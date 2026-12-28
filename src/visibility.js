import * as T from 'three'

// Agrupar por celdas, conservando una sola llamada de dibujo por material.
// Las piezas son estáticas. Solo cambian la lista de índices y las instancias
// visibles, después de dibujar el mapa de sombras completo una vez.
const box = new T.Box3()
const matrix = new T.Matrix4()

function partition(mesh, software) {
  const geo = mesh.geometry
  const cells = new Map()
  const indexed = !mesh.isInstancedMesh
  const count = indexed ? geo.attributes.position.count / 3 : mesh.count
  if (!geo.boundingBox) geo.computeBoundingBox()
  const p = geo.attributes.position,
    v = new T.Vector3()
  for (let i = 0; i < count; i++) {
    if (indexed) {
      box.makeEmpty()
      for (let j = 0; j < 3; j++) box.expandByPoint(v.fromBufferAttribute(p, i * 3 + j))
    } else {
      mesh.getMatrixAt(i, matrix)
      box.copy(geo.boundingBox).applyMatrix4(matrix)
    }
    const key = Math.floor(box.min.x / 6) * 8192 + Math.floor(box.min.z / 6)
    if (!cells.has(key)) cells.set(key, { bounds: new T.Box3(), idx: [] })
    const part = cells.get(key)
    part.bounds.union(box)
    if (indexed) part.idx.push(i * 3, i * 3 + 1, i * 3 + 2)
    else part.idx.push(i)
  }
  const batches = [...cells.values()]
  if (indexed) {
    const range = software && ['shops', 'carpentry'].includes(mesh.material.customProgramCacheKey()) ? 64 : 104
    const indices = new (p.count > 65535 ? Uint32Array : Uint16Array)(p.count)
    const attr = new T.BufferAttribute(indices, 1).setUsage(T.DynamicDrawUsage)
    geo.setIndex(attr)
    return (frustum, camera) => {
      let k = 0
      for (const { bounds, idx } of batches) {
        if (!frustum.intersectsBox(bounds) || bounds.distanceToPoint(camera.position) > range) continue
        indices.set(idx, k)
        k += idx.length
      }
      geo.setDrawRange(0, k)
      attr.clearUpdateRanges()
      if (k) attr.addUpdateRange(0, k)
      attr.needsUpdate = !!k
    }
  }
  const { instanceMatrix: m, instanceColor: c } = mesh
  const original = m.array.slice(),
    colors = c.array.slice()
  const props = geo.type === 'BoxGeometry' || geo.type === 'CylinderGeometry'
  const far = software
    ? mesh.material.transparent
      ? 28
      : props
        ? 33
        : 48
    : mesh.material.transparent
      ? 40
      : props
        ? 62
        : 76
  return (frustum, camera) => {
    let k = 0
    for (const { bounds, idx } of batches) {
      if (!frustum.intersectsBox(bounds) || bounds.distanceToPoint(camera.position) > far) continue
      for (const i of idx) {
        for (let j = 0; j < 16; j++) m.array[k * 16 + j] = original[i * 16 + j]
        for (let j = 0; j < 3; j++) c.array[k * 3 + j] = colors[i * 3 + j]
        k++
      }
    }
    mesh.count = k
    for (const attr of [m, c]) {
      attr.clearUpdateRanges()
      if (k) attr.addUpdateRange(0, k * attr.itemSize)
      attr.needsUpdate = !!k
    }
  }
}

export function visibleParts(scene, software) {
  const frustum = new T.Frustum(),
    vp = new T.Matrix4(),
    last = new T.Matrix4()
  const scenery = scene.children.slice()
  let parts
  return (camera) => {
    if (!parts) {
      parts = scenery
        .filter(
          (m) =>
            (m.isInstancedMesh && m.count > 4) ||
            (m.isMesh && !m.isInstancedMesh && !m.geometry.index && m.geometry.attributes.position.count > 1000)
        )
        .map((m) => partition(m, software))
    }
    camera.updateMatrixWorld()
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    if (vp.equals(last)) return
    last.copy(vp)
    frustum.setFromProjectionMatrix(vp)
    for (const update of parts) update(frustum, camera)
    for (const m of scenery)
      if (m.isSprite && m.material.blending === T.AdditiveBlending && m.userData.lamp) {
        m.visible = m.position.distanceToSquared(camera.position) < 38 ** 2
      }
  }
}

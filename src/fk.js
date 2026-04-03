export function identity() {
  return[
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1
  ]
}

export function multiply(A, B) {
  const R = new Array(16).fill(0)
  for(let col = 0; col < 4; col++){
    for(let row = 0; row < 4; row++){
      let sum = 0
      for(let k = 0; k < 4; k++){
        sum += A[row + k * 4] * B[k + col * 4]
      }
      R[row + col * 4] = sum
    }
  }
  return R
}

export function revoluteMatrix(angle) {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return [
    c, s, 0, 0,
    -s, c, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1
  ]
}

export function prismaticMatrix(d) {
  return [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, d, 0, 1
  ]
}

export function linkMatrix(length) {
  return [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, length, 0, 1
  ]
}

export function computeFK(joints, linkLenghts) {
  let T = identity()

  T = multiply(T, linkMatrix(0.22)) // base offset

  for(let i = 0; i < joints.length; i++){
    const { type, value } = joints[i]

    if(type === 'revolute') {
      T = multiply(T, revoluteMatrix(value * Math.PI / 180))
    } else {
      T = multiply(T, prismaticMatrix(value))
    }

    T = multiply(T, linkMatrix(linkLenghts[i]))
  }

  return {
    x: T[12].toFixed(3),
    y: T[13].toFixed(3),
    z: T[14].toFixed(3)
  }
}
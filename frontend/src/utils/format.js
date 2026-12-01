/**
 * 숫자에 천 단위 콤마 적용
 */
export const formatNumber = (value) => {
  if (value === null || value === undefined || value === '') {
    return ''
  }
  const number = String(value).replace(/,/g, '')
  if (isNaN(number)) return ''
  return Number(number).toLocaleString('ko-KR')
}

/**
 * 콤마 제거 후 숫자로 변환
 */
export const unformatNumber = (value) => {
  if (value === null || value === undefined || value === '') {
    return null
  }
  const number = String(value).replace(/,/g, '')
  return number === '' ? null : Number(number)
}

/**
 * 숫자를 한글 금액으로 변환
 *
 * 예: 320000000 -> 삼억이천만원
 */
export const numberToKorean = (value) => {
  if (value === null || value === undefined || value === '') {
    return ''
  }

  const num = Math.floor(Number(String(value).replace(/,/g, '')))

  if (!Number.isSafeInteger(num) || num < 0) {
    return ''
  }

  if (num === 0) return '영원'

  const digits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구']
  const smallUnits = ['', '십', '백', '천']
  const largeUnits = ['', '만', '억', '조']

  const convertChunk = (chunk) => {
    let result = ''

    for (let i = 3; i >= 0; i--) {
      const digit = Math.floor(chunk / Math.pow(10, i)) % 10

      if (digit === 0) continue

      // 십, 백, 천 앞의 '일'은 생략
      const digitText = digit === 1 && i > 0 ? '' : digits[digit]

      result += digitText + smallUnits[i]
    }

    return result
  }

  let result = ''
  let unitIndex = 0
  let remaining = num

  while (remaining > 0) {
    const chunk = remaining % 10000

    if (chunk > 0) {
      result = convertChunk(chunk) + largeUnits[unitIndex] + result
    }

    remaining = Math.floor(remaining / 10000)
    unitIndex++
  }

  return result + '원'
}

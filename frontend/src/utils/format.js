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

/**
 * 디딤돌 이율 데이터 형식 커스텀
 * @param xml
 * @returns {*|string|string}
 */
export const formatXml = (xml) => {
  if (!xml) return '';

  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xml, 'text/xml');

  // XML 파싱 오류 확인
  if (xmlDoc.querySelector('parsererror')) {
    return xml;
  }

  const formatNode = (node, depth = 0) => {
    const indent = '  '.repeat(depth);

    // 텍스트 노드
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent.trim();
    }

    // 요소 노드
    if (node.nodeType === Node.ELEMENT_NODE) {
      const children = [...node.childNodes].filter((child) => {
        return (
          child.nodeType === Node.ELEMENT_NODE ||
          (child.nodeType === Node.TEXT_NODE && child.textContent.trim())
        );
      });

      // 자식 노드가 없는 경우
      if (children.length === 0) {
        return `${indent}<${node.nodeName}></${node.nodeName}>`;
      }

      // 텍스트만 있는 경우
      if (
        children.length === 1 &&
        children[0].nodeType === Node.TEXT_NODE
      ) {
        return `${indent}<${node.nodeName}>${children[0].textContent.trim()}</${node.nodeName}>`;
      }

      // 자식 요소가 있는 경우
      const childContent = children
        .map((child) => formatNode(child, depth + 1))
        .join('\n');

      return `${indent}<${node.nodeName}>\n${childContent}\n${indent}</${node.nodeName}>`;
    }

    return '';
  };

  return formatNode(xmlDoc.documentElement);
};

/**
 * Didim Info response parser
 * @param resXml
 * @returns {{applyDy: () => string, interestRates: {repaymentPeriod: number, incomeLimit: number, interestRate: number}[]}}
 */
export const formatXml2 = (resXml) => {
  console.log("@@@ formatXml2 resXml = " + JSON.stringify(resXml))

  const parser = new DOMParser()
  const xmlDoc = parser.parseFromString(resXml.data, 'text/xml')

  if (xmlDoc.querySelector('parsererror')) {
    throw new Error('XML 파싱에 실패했습니다.')
  }

  const resultCode = xmlDoc.querySelector('resultCode')?.textContent

  if (resultCode !== '00') {
    throw new Error('공공데이터 조회 실패')
  }

  const item = xmlDoc.querySelector('item')

  if (!item) {
    throw new Error('이율 데이터가 존재하지 않습니다.')
  }

  const applyDy = item.querySelector('applyDy')?.textContent

  const interestRates = Array.from(item.children)
    .filter(element => element.tagName.startsWith('interest_'))
    .map(element => {
      const [, repaymentPeriod, incomeLimit] = element.tagName.split('_')

      return {
        repaymentPeriod: `${Number(repaymentPeriod.replace('y', ''))}년`,
        incomeLimit: `${Number(incomeLimit)}만원`,
        interestRate: `${Number(element.textContent)}%`,
      }
    })

  return {
    applyDy,
    interestRates
  }
}

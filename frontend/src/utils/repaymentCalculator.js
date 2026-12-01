/**
 * 원리금 균등분할 상환
 * principal: 상환 원금
 * annualRate: 사용자가 입력 연이율(%)
 * months: 상환 개월수
 */
export const calculateEqualPayment = (principal, annualRate, months) => {
  // 연이율을 월이율로 변환
  const rate = annualRate / 100 / 12
  // 월 납입액 계산
  const payment = rate === 0 ? principal / months : principal * rate * Math.pow(1 + rate, months) / (Math.pow(1 + rate, months) - 1)

  let remainingPrincipal = principal  // 잔여 대출 원금
  let interestSum = 0         // 이자 합계
  let paymentSum = 0          // 월 납입액 합계

  const schedule = [];          // 월별 납부 현황 변수

  for (let month = 1; month <= months; month++) {
    // 해당 월 이자
    const interest = remainingPrincipal * rate
    // 마지막 회차는 잔여 원금 전액 상환
    const principalPayment = month === months ? remainingPrincipal : Math.min(payment - interest, remainingPrincipal)
    const actualPayment = principalPayment + interest

    remainingPrincipal = Math.max(0, remainingPrincipal - principalPayment)

    interestSum += interest
    paymentSum += actualPayment

    schedule.push({
      month,
      principal: principalPayment,
      interest,
      payment: actualPayment,
      remaining: remainingPrincipal
    })
  }

  return {
    monthlyAmount: payment,
    schedule,
    interestAmount: interestSum,
    totalAmount: paymentSum
  }
}

/**
 * 원금 균등분할 상환
 * principal: 상환 원금
 * annualRate: 사용자가 입력 연이율(%)
 * months: 상환 개월수
 * 원금은 매월 동일하지만 이자가 감소하기 때문에 월 납입금도 점차 감소
 */
export const calculateEqualPrincipal = (principal, annualRate, months) => {
  const rate = annualRate / 100 / 12    // 연이율 -> 월이율로 변환
  const principalPerMonth = principal / months

  let remainingPrincipal = principal    // 잔여 대출 원금
  let interestSum = 0           // 누적 이자
  let paymentSum = 0            // 누적 납입금
  const schedule = []             // 월별 상환 내역

  for (let month = 1; month <= months; month++) {
    const interest = remainingPrincipal * rate
    const principalPayment = month === months ? remainingPrincipal : Math.min(principalPerMonth, remainingPrincipal)
    const payment = principalPayment + interest

    remainingPrincipal = Math.max(0, remainingPrincipal - principalPayment)

    interestSum += interest
    paymentSum += payment

    schedule.push({
      month,
      principal: principalPayment,
      interest,
      payment,
      remaining: remainingPrincipal
    })
  }

  return {
    monthlyAmount: schedule[0]?.payment ?? 0, // 월별 납입금 아닌 첫 월 납입금
    schedule,
    interestAmount: interestSum,
    totalAmount: paymentSum
  }
}

/**
 * 체증식 분할 상환
 * principal: 상환 원금
 * annualRate: 사용자가 입력 연이율(%)
 * months: 상환 개월수
 * monthlyIncrease : 매월 증가하는 납입금
 */
export const graduated = (principal, annualRate, months, monthlyIncrease) => {
  console.log("@@@ graduated parameter validation principal = " + principal)
  console.log("@@@ graduated parameter validation annualRate = " + annualRate)
  console.log("@@@ graduated parameter validation months = " + months)
  console.log("@@@ graduated parameter validation monthlyIncrease = " + monthlyIncrease)

  // 월이율
  const rate = annualRate / 100 / 12

  // 현재가치 계산을 위한 합계
  let discountSum = 0
  let increaseDiscountSum = 0

  for (let month = 1; month <= months; month++) {
    const discountFactor = Math.pow(1 + rate, -month)
    discountSum += discountFactor
    increaseDiscountSum += (month - 1) * discountFactor
  }

  // 최초 월 납입금 산출
  const firstPayment = (principal - monthlyIncrease * increaseDiscountSum) / discountSum

  if (firstPayment <= 0) {throw new Error('체증금액이 너무 커서 계산할 수 없습니다.')}

  // 월별 상환 계산
  let remainingPrincipal = principal
  let interestSum = 0
  let paymentSum = 0

  const schedule = []
  for (let month = 1; month <= months; month++) {
    // 월별 납입금
    const payment =
      firstPayment + (month - 1) * monthlyIncrease

    // 월 이자
    const interest = remainingPrincipal * rate

    // 원금 상환액
    let principalPayment = payment - interest

    if (principalPayment <= 0) {
      throw new Error(
        `${month}회차 납입금이 이자보다 작습니다.`
      )
    }

    // 마지막 회차 잔여 원금 정산
    if (month === months) {principalPayment = remainingPrincipal}

    // 실제 납입금 재계산
    const actualPayment = principalPayment + interest

    // 잔여 원금
    remainingPrincipal = Math.max(0, remainingPrincipal - principalPayment)

    // 누적 금액
    interestSum += interest
    paymentSum += actualPayment

    schedule.push({
      month,
      principal: principalPayment,
      interest,
      payment: actualPayment,
      remaining: remainingPrincipal
    })
  }

  return {
    monthlyAmount: schedule[0]?.payment ?? 0,
    lastMonthlyAmount: schedule.at(-1)?.payment ?? 0,
    schedule,
    principalAmount: principal,
    interestAmount: interestSum,
    totalAmount: paymentSum
  }
}

// 상환 방식별 함수 매핑
const repaymentCalculators = {
  EQUAL_PAYMENT: calculateEqualPayment,
  EQUAL_PRINCIPAL: calculateEqualPrincipal,
  GRADUATED: graduated
}

// 공통 계산 함수
export const calculateRepayment = (repaymentType, principal, annualRate, months) => {
  const calculator = repaymentCalculators[repaymentType]
  if (!calculator) {
    throw new Error(`지원하지 않는 상환 방식입니다: ${repaymentType}`)
  }
  return calculator(principal, annualRate, months)
}

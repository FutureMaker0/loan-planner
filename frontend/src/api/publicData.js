import axios from 'axios';
import { formatXml2 } from '@/utils/format';

const http = axios.create({
  baseURL: '/api',
  withCredentials: true, // 모든 요청에 쿠키를 포함하여 전송
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * 대출 종류 공공 데이터 API
 * @returns {Promise<void>}
 */
// export const getLoanProducts = async () => {
//   loading.value = true;
//   errorMessage.value = '';
//   loanData.value = null;
//
//   try {
//     const response = await http.get('/public-data/loan-products', {
//       params: {
//         likeFinPrdNm: likeFinPrdNm.value || undefined, // 검색어
//       }
//     });
//
//     loanData.value = response.data.response;
//   } catch (error) {
//     errorMessage.value = error.response?.data?.message || error.message || '대출상품 API 호출 중 오류가 발생했습니다.';
//     console.error('대출상품 조회 실패:', error);
//   } finally {
//     loading.value = false;
//   }
// };

/**
 * 디딤돌 상환 이율 공공 데이터 API
 * @returns {Promise<{applyDy: string, interestRates: {repaymentPeriod: string, incomeLimit: string, interestRate: string}[]}>}
 */
export const getDidimdolLoanRate = async (params) => {
  try {
    const response = await http.get('/public-data/didimdol-info', {
      params,
      responseType: 'text'
    });
    return formatXml2(response);
  } catch (error) {
    console.error('대출이율 조회 실패:', error);
  }
};

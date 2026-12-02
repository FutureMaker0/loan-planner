<script setup>
import { ref, computed } from 'vue';
import axios from 'axios';
import '@/assets/css/loan.css';
import '@/assets/css/rate.css';
import LoanPayCalculate from './components/LoanPayCalculate.vue'
import LoanPayHistory from './components/LoanPayHistory.vue'
import LoanPayOptions from "@/views/components/LoanPayOptions.vue";
import { formatXml } from '@/utils/format';
import { getDidimdolLoanRate } from '@/api/publicData';

const http = axios.create({
  baseURL: '/api',
  withCredentials: true, // 모든 요청에 쿠키를 포함하여 전송
  headers: {
    'Content-Type': 'application/json',
  },
});

const loanPayCalculateDialog = ref(false);
const loanPayHistoryDialog = ref(false);
const loanPayOptionsDialog = ref(false);

const likeFinPrdNm = ref('디딤돌');
const loading = ref(false);

const loanData = ref(null); // 대출 종류 공공 데이터
const errorMessage = ref('');

// 이율 공동 파라미터
const rateParams = ref({
  pageNo: '1',
  numOfRows: '10',
  dataType: 'JSON'
});

// 이율 데이터
const rateCustomData = ref(null);

const loanItems = computed(() => {
  const items = loanData.value?.body?.items?.item;
  if (!items) return [];
  // API가 단일 객체를 반환하는 경우도 처리
  return Array.isArray(items) ? items : [items];
});

const totalCount = computed(() => {
  return loanData.value?.body?.totalCount ?? 0;
});

const searchLoanProducts = async () => {
  loading.value = true;
  errorMessage.value = '';
  loanData.value = null;

  try {
    const response = await http.get('/public-data/loan-products', {
      params: {
        likeFinPrdNm: likeFinPrdNm.value || undefined, // 검색어
      }
    });

    loanData.value = response.data.response;
  } catch (error) {
    errorMessage.value = error.response?.data?.message || error.message || '대출상품 API 호출 중 오류가 발생했습니다.';
    console.error('대출상품 조회 실패:', error);
  } finally {
    loading.value = false;
  }
};

const searchLoanRate = async () => {
  loading.value = true;
  try {
    const response = await getDidimdolLoanRate(rateParams.value);
    rateCustomData.value = response;
    console.log('대출이율 API 응답 response:', response);
    console.log('대출이율 API 응답 rateCustomData.value:', rateCustomData.value);
  } catch (error) {
    console.error('대출이율 조회 실패:', error);
  } finally {
    loading.value = false;
  }
};

// const searchLoanProducts = async () => {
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
</script>

<template>
  <v-container fluid>
    <v-row>
      <v-col cols="12">
        <h2 class="text-h5 mb-4">API 연동 테스트</h2>

        <!-- 검색 영역 -->
        <v-card class="pa-4 mb-4" variant="outlined">
          <v-row align="center">
<!--            <v-col cols="12" md="4">-->
<!--              <v-text-field-->
<!--                v-model="keyword"-->
<!--                label="대출상품명"-->
<!--                placeholder="예: 디딤돌"-->
<!--                variant="outlined"-->
<!--                density="compact"-->
<!--                hide-details-->
<!--                clearable-->
<!--                @keyup.enter="searchLoanProducts"-->
<!--              />-->
<!--            </v-col>-->

            <v-col cols="12" md="2">
              <v-btn
                color="primary"
                block
                :loading="loading"
                @click="searchLoanProducts"
              >
                상품조회
              </v-btn>
              <br>
              <v-btn
                color="primary"
                block
                :loading="loading"
                @click="searchLoanRate"
              >
                이율조회
              </v-btn>
              <br>
              <v-btn
                color="primary"
                block
                :loading="loading"
                @click="loanPayCalculateDialog = true"
              >
                계산
              </v-btn>
              <LoanPayCalculate v-model="loanPayCalculateDialog"/>
              <br>
              <v-btn
                color="primary"
                block
                :loading="loading"
                @click="loanPayHistoryDialog = true"
              >
                납부
              </v-btn>
              <LoanPayHistory v-model="loanPayHistoryDialog"/>
              <br>
              <v-btn
                color="primary"
                block
                :loading="loading"
                @click="loanPayOptionsDialog = true"
              >
                상환 방식
              </v-btn>
              <LoanPayOptions v-model="loanPayOptionsDialog"/>
            </v-col>
          </v-row>
        </v-card>

        <!-- 결과 요약 -->
        <v-card
          v-if="loanData"
          class="pa-4 mb-4"
          variant="outlined"
        >
          <v-row>
            <v-col cols="6" md="3">
              <div class="text-caption text-grey">응답 코드</div>
              <div class="text-h6">
<!--                {{ loanData.response?.header?.resultCode }}-->
                {{ loanData?.header?.resultCode }}
              </div>
            </v-col>

            <v-col cols="6" md="3">
              <div class="text-caption text-grey">응답 메시지</div>
              <div class="text-h6">
                {{ loanData?.header?.resultMsg }}
              </div>
            </v-col>

            <v-col cols="6" md="3">
              <div class="text-caption text-grey">전체 데이터</div>
              <div class="text-h6">
                {{ totalCount }}
              </div>
            </v-col>
          </v-row>
        </v-card>

        <!-- 에러 메시지 -->
        <v-alert
          v-if="errorMessage"
          type="error"
          variant="tonal"
          class="mb-4"
        >
          {{ errorMessage }}
        </v-alert>

        <!-- 상품 목록 -->
        <v-card
          v-if="loanItems.length > 0"
          variant="outlined"
        >
          <v-card-title>
            조회 결과
            <v-chip class="ml-2" color="primary">
              {{ loanItems.length }}건
            </v-chip>
          </v-card-title>

          <v-divider />

          <br><br>

          <v-table>
            <thead>
            <tr>
              <th>상품명</th>
              <th>취급기관</th>
              <th>금리</th>
              <th>대출한도</th>
              <th>대출기간</th>
            </tr>
            </thead>

            <tbody>
            <tr
              v-for="(item, index) in loanItems"
              :key="`${item.basYm}-${item.snq}-${index}`"
            >
              <td>{{ item.finPrdNm }}</td>
              <td>{{ item.ofrInstNm }}</td>
              <td>{{ item.irt }}</td>
              <td>{{ item.lnLmt }}</td>
              <td>{{ item.maxTotLnTrm }}</td>
            </tr>
            </tbody>
          </v-table>
        </v-card>

        <v-alert
          v-else-if="loanData && !loading"
          type="info"
          variant="tonal"
        >
          조회된 대출상품이 없습니다.
        </v-alert>

        <!-- 원본 JSON 응답 -->
        <v-card
          v-if="loanData"
          class="mt-4"
          variant="outlined"
        >
          <br><br>
          <v-card-title>
            API 원본 JSON 응답
          </v-card-title>

          <v-divider />

          <v-card-text>
            <pre class="json-view">{{ JSON.stringify(loanData, null, 2) }}</pre>
          </v-card-text>
        </v-card>

        <!-- 이율 데이터 -->
        <v-card
          v-if="rateCustomData"
          class="pa-4 mb-4"
          variant="outlined"
        >
          <br><br>
          <v-card-title>
            대출이율 API 원본 응답
          </v-card-title>

          <v-divider class="mb-4" />

          <v-card-text>
            <pre class="xml-view">{{ JSON.stringify(rateCustomData, null, 2) }}</pre>
          </v-card-text>
        </v-card>

        <!-- 에러 메시지 -->
        <v-alert
          v-if="errorMessage"
          type="error"
          variant="tonal"
          class="mb-4"
        >
          {{ errorMessage }}
        </v-alert>

      </v-col>
    </v-row>
  </v-container>
</template>

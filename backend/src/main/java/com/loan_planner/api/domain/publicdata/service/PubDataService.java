package com.loan_planner.api.domain.publicdata.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;

@Service
public class PubDataService {

    @Value("${public-data.service-key}")
    private String serviceKey;

    @Value("${public-data.loan-products-url}")
    private String loanProductsUrl;

    @Value("${public-data.loan-didimdol-info-url}")
    private String loanDidimdolInfoUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    // 대출상품 조회 API
    public JsonNode getLoanProducts(String likeFinPrdNm) {
        String url = UriComponentsBuilder
                .fromUriString(loanProductsUrl)
                .queryParam("serviceKey", serviceKey)
                .queryParam("resultType", "json")
                .queryParam("likeFinPrdNm", likeFinPrdNm)
                .build()
                .toUriString();

        return restTemplate.getForObject(url, JsonNode.class);
    }

    // 디딤돌 상환기간 별 이율 조회 API
    public String getDidimdolInfo(String pageNo, String numOfRows, String dataType) {
        String url = UriComponentsBuilder
                .fromUriString(loanDidimdolInfoUrl)
                .queryParam("serviceKey", serviceKey)
                .queryParam("pageNo", pageNo)
                .queryParam("numOfRows", numOfRows)
                .queryParam("resultType", dataType)
                .build()
                .toUriString();

        return restTemplate.getForObject(url, String.class);
    }

}

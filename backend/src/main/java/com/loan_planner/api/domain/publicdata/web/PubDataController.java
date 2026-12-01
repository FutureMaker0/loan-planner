package com.loan_planner.api.domain.publicdata.web;

import com.loan_planner.api.domain.publicdata.service.PubDataService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/public-data")
public class PubDataController {

    private final PubDataService pubDataService;

    // 상품 조회
    @GetMapping("/loan-products")
    public ResponseEntity<JsonNode> getLoanProducts(
        @RequestParam(required = false) String likeFinPrdNm
    ) {
        JsonNode result = pubDataService.getLoanProducts(likeFinPrdNm);
        return ResponseEntity.ok(result);
    }

//    // didim 이율 조회
//    @GetMapping("/loan-products")
//    public ResponseEntity<Void> getLoanProducts() {
//        pubDataService.getLoanProducts();
//        return ResponseEntity.ok().build();
//    }

}

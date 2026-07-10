package com.wealthos.demo.controller;


import com.wealthos.demo.service.BudgetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    @Autowired private BudgetService budgetService;

    @PostMapping
    public ResponseEntity<?> setBudget(
            @AuthenticationPrincipal UserDetails user,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(budgetService.setBudget(
                user.getUsername(),
                body.get("category"),
                new BigDecimal(body.get("monthlyLimit")),
                Integer.parseInt(body.get("month")),
                Integer.parseInt(body.get("year"))
        ));
    }

    @GetMapping
    public ResponseEntity<?> getMonthly(
            @AuthenticationPrincipal UserDetails user,
            @RequestParam int month,
            @RequestParam int year) {
        return ResponseEntity.ok(
                budgetService.getMonthlyBudgets(user.getUsername(), month, year));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long id) {
        budgetService.deleteBudget(user.getUsername(), id);
        return ResponseEntity.ok(Map.of("message", "Budget deleted"));
    }
}
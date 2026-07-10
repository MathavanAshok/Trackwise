package com.wealthos.demo.controller;


import com.wealthos.demo.service.IncomeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/incomes")
public class IncomeController {

    @Autowired private IncomeService incomeService;

    @PostMapping
    public ResponseEntity<?> add(
            @AuthenticationPrincipal UserDetails user,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(incomeService.addIncome(
                user.getUsername(),
                body.get("title"),
                new BigDecimal(body.get("amount")),
                body.get("source"),
                LocalDate.parse(body.get("incomeDate")),
                body.get("description")
        ));
    }

    @GetMapping
    public ResponseEntity<?> getAll(
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(incomeService.getAll(user.getUsername()));
    }

    @GetMapping("/monthly")
    public ResponseEntity<?> getMonthly(
            @AuthenticationPrincipal UserDetails user,
            @RequestParam int month, @RequestParam int year) {
        return ResponseEntity.ok(
                incomeService.getMonthly(user.getUsername(), month, year));
    }

    @GetMapping("/monthly/total")
    public ResponseEntity<?> getMonthlyTotal(
            @AuthenticationPrincipal UserDetails user,
            @RequestParam int month, @RequestParam int year) {
        return ResponseEntity.ok(Map.of(
                "total", incomeService.getMonthlyTotal(user.getUsername(), month, year)
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long id) {
        incomeService.deleteIncome(user.getUsername(), id);
        return ResponseEntity.ok(Map.of("message", "Income deleted"));
    }
}
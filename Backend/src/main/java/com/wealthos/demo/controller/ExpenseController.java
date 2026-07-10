package com.wealthos.demo.controller;


import com.wealthos.demo.service.ExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    @Autowired private ExpenseService expenseService;

    @PostMapping
    public ResponseEntity<?> add(@AuthenticationPrincipal UserDetails user,
                                 @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(expenseService.add(
                user.getUsername(), body.get("title"),
                new BigDecimal(body.get("amount")), body.get("category"),
                LocalDate.parse(body.get("expenseDate")), body.get("description")));
    }

    @GetMapping
    public ResponseEntity<?> getAll(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(expenseService.getAll(user.getUsername()));
    }

    @GetMapping("/monthly")
    public ResponseEntity<?> getMonthly(@AuthenticationPrincipal UserDetails user,
                                        @RequestParam int month, @RequestParam int year) {
        return ResponseEntity.ok(expenseService.getMonthly(user.getUsername(), month, year));
    }

    @GetMapping("/monthly/total")
    public ResponseEntity<?> getTotal(@AuthenticationPrincipal UserDetails user,
                                      @RequestParam int month, @RequestParam int year) {
        return ResponseEntity.ok(Map.of(
                "total", expenseService.getMonthlyTotal(user.getUsername(), month, year)));
    }

    @GetMapping("/category-summary")
    public ResponseEntity<?> getCategorySummary(@AuthenticationPrincipal UserDetails user,
                                                @RequestParam int month, @RequestParam int year) {
        return ResponseEntity.ok(expenseService.getCategorySummary(user.getUsername(), month, year));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@AuthenticationPrincipal UserDetails user,
                                    @PathVariable Long id,
                                    @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(expenseService.update(
                user.getUsername(), id, body.get("title"),
                new BigDecimal(body.get("amount")), body.get("category"),
                LocalDate.parse(body.get("expenseDate")), body.get("description")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@AuthenticationPrincipal UserDetails user,
                                    @PathVariable Long id) {
        expenseService.delete(user.getUsername(), id);
        return ResponseEntity.ok(Map.of("message", "Deleted"));
    }
}

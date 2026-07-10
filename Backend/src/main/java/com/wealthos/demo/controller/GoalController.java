package com.wealthos.demo.controller;

import com.wealthos.demo.service.GoalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    @Autowired private GoalService goalService;

    @PostMapping
    public ResponseEntity<?> addGoal(
            @AuthenticationPrincipal UserDetails user,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(goalService.addGoal(
                user.getUsername(),
                body.get("name"),
                new BigDecimal(body.get("targetAmount")),
                LocalDate.parse(body.get("deadline"))
        ));
    }

    @GetMapping
    public ResponseEntity<?> getAll(
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(goalService.getAllGoals(user.getUsername()));
    }

    @PatchMapping("/{id}/add-savings")
    public ResponseEntity<?> addSavings(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(goalService.addSavings(
                user.getUsername(), id,
                new BigDecimal(body.get("amount"))
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Long id) {
        goalService.deleteGoal(user.getUsername(), id);
        return ResponseEntity.ok(Map.of("message", "Goal deleted"));
    }
}
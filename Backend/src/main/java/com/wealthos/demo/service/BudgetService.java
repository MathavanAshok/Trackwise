package com.wealthos.demo.service;

import com.wealthos.demo.entity.Budget;
import com.wealthos.demo.entity.User;
import com.wealthos.demo.repository.BudgetRepository;
import com.wealthos.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;

@Service
public class BudgetService {

    @Autowired private BudgetRepository budgetRepository;
    @Autowired private UserRepository userRepository;

    private User getUser(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }

    public Budget setBudget(String email, String category,
                            BigDecimal monthlyLimit, int month, int year) {
        User user = getUser(email);

        // If budget already exists for this category/month/year, update it
        return budgetRepository
                .findByUserIdAndCategoryAndMonthAndYear(user.getId(), category, month, year)
                .map(existing -> {
                    existing.setMonthlyLimit(monthlyLimit);
                    return budgetRepository.save(existing);
                })
                .orElseGet(() -> budgetRepository.save(
                        Budget.builder()
                                .category(category)
                                .monthlyLimit(monthlyLimit)
                                .month(month)
                                .year(year)
                                .user(user)
                                .build()
                ));
    }

    public List<Budget> getMonthlyBudgets(String email, int month, int year) {
        return budgetRepository.findByUserIdAndMonthAndYear(
                getUser(email).getId(), month, year);
    }

    public void deleteBudget(String email, Long id) {
        Budget budget = budgetRepository.findById(id).orElseThrow();
        if (!budget.getUser().getEmail().equals(email))
            throw new RuntimeException("Unauthorized");
        budgetRepository.delete(budget);
    }
}
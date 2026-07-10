package com.wealthos.demo.service;

import com.wealthos.demo.entity.Expense;
import com.wealthos.demo.entity.User;
import com.wealthos.demo.repository.ExpenseRepository;
import com.wealthos.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ExpenseService {

    @Autowired private ExpenseRepository expenseRepository;
    @Autowired private UserRepository userRepository;

    private User getUser(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }

    public Expense add(String email, String title, BigDecimal amount,
                       String category, LocalDate date, String description) {
        User user = getUser(email);
        return expenseRepository.save(Expense.builder()
                .title(title).amount(amount).category(category)
                .expenseDate(date).description(description).user(user).build());
    }

    public List<Expense> getAll(String email) {
        return expenseRepository.findByUserIdOrderByExpenseDateDesc(getUser(email).getId());
    }

    public List<Expense> getMonthly(String email, int month, int year) {
        return expenseRepository.findByUserIdAndMonthAndYear(getUser(email).getId(), month, year);
    }

    public BigDecimal getMonthlyTotal(String email, int month, int year) {
        BigDecimal total = expenseRepository.sumByUserIdAndMonthAndYear(
                getUser(email).getId(), month, year);
        return total != null ? total : BigDecimal.ZERO;
    }

    public List<Map<String, Object>> getCategorySummary(String email, int month, int year) {
        return expenseRepository.getCategoryWiseSummary(getUser(email).getId(), month, year)
                .stream().map(row -> Map.of("category", row[0], "total", row[1]))
                .collect(Collectors.toList());
    }

    public Expense update(String email, Long id, String title, BigDecimal amount,
                          String category, LocalDate date, String description) {
        Expense e = expenseRepository.findById(id).orElseThrow();
        if (!e.getUser().getEmail().equals(email)) throw new RuntimeException("Unauthorized");
        e.setTitle(title); e.setAmount(amount); e.setCategory(category);
        e.setExpenseDate(date); e.setDescription(description);
        return expenseRepository.save(e);
    }

    public void delete(String email, Long id) {
        Expense e = expenseRepository.findById(id).orElseThrow();
        if (!e.getUser().getEmail().equals(email)) throw new RuntimeException("Unauthorized");
        expenseRepository.delete(e);
    }
}
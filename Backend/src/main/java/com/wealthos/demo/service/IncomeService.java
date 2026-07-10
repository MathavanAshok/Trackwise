package com.wealthos.demo.service;



import com.wealthos.demo.entity.Income;
import com.wealthos.demo.entity.User;
import com.wealthos.demo.repository.IncomeRepository;
import com.wealthos.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class IncomeService {

    @Autowired private IncomeRepository incomeRepository;
    @Autowired private UserRepository userRepository;

    private User getUser(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }

    public Income addIncome(String email, String title, BigDecimal amount,
                            String source, LocalDate date, String description) {
        User user = getUser(email);
        return incomeRepository.save(
                Income.builder()
                        .title(title)
                        .amount(amount)
                        .source(source)
                        .incomeDate(date)
                        .description(description)
                        .user(user)
                        .build()
        );
    }

    public List<Income> getAll(String email) {
        return incomeRepository.findByUserIdOrderByIncomeDateDesc(
                getUser(email).getId()
        );
    }

    public List<Income> getMonthly(String email, int month, int year) {
        return incomeRepository.findByUserIdAndMonthAndYear(
                getUser(email).getId(), month, year
        );
    }

    public BigDecimal getMonthlyTotal(String email, int month, int year) {
        BigDecimal total = incomeRepository.sumByUserIdAndMonthAndYear(
                getUser(email).getId(), month, year
        );
        return total != null ? total : BigDecimal.ZERO;
    }

    public void deleteIncome(String email, Long id) {
        Income income = incomeRepository.findById(id).orElseThrow();
        if (!income.getUser().getEmail().equals(email))
            throw new RuntimeException("Unauthorized");
        incomeRepository.delete(income);
    }
}
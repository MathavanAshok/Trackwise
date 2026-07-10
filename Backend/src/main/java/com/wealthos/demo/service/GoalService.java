package com.wealthos.demo.service;


import com.wealthos.demo.entity.Goal;
import com.wealthos.demo.entity.User;
import com.wealthos.demo.repository.GoalRepository;
import com.wealthos.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class GoalService {

    @Autowired private GoalRepository goalRepository;
    @Autowired private UserRepository userRepository;

    private User getUser(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }

    public Goal addGoal(String email, String name,
                        BigDecimal targetAmount, LocalDate deadline) {
        User user = getUser(email);
        return goalRepository.save(Goal.builder()
                .name(name)
                .targetAmount(targetAmount)
                .savedAmount(BigDecimal.ZERO)
                .deadline(deadline)
                .status("IN_PROGRESS")
                .user(user)
                .build());
    }

    public List<Goal> getAllGoals(String email) {
        return goalRepository.findByUserIdOrderByDeadlineAsc(getUser(email).getId());
    }

    public Goal addSavings(String email, Long id, BigDecimal amount) {
        Goal goal = goalRepository.findById(id).orElseThrow();
        if (!goal.getUser().getEmail().equals(email))
            throw new RuntimeException("Unauthorized");

        BigDecimal newAmount = goal.getSavedAmount().add(amount);
        goal.setSavedAmount(newAmount);

        if (newAmount.compareTo(goal.getTargetAmount()) >= 0)
            goal.setStatus("COMPLETED");

        return goalRepository.save(goal);
    }

    public void deleteGoal(String email, Long id) {
        Goal goal = goalRepository.findById(id).orElseThrow();
        if (!goal.getUser().getEmail().equals(email))
            throw new RuntimeException("Unauthorized");
        goalRepository.delete(goal);
    }
}
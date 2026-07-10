package com.wealthos.demo.repository;


import com.wealthos.demo.entity.Income;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface IncomeRepository extends JpaRepository<Income, Long> {

    List<Income> findByUserIdOrderByIncomeDateDesc(Long userId);

    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.user.id = :userId " +
            "AND MONTH(i.incomeDate) = :month AND YEAR(i.incomeDate) = :year")
    BigDecimal sumByUserIdAndMonthAndYear(
            @Param("userId") Long userId,
            @Param("month") int month,
            @Param("year") int year
    );

    @Query("SELECT i FROM Income i WHERE i.user.id = :userId " +
            "AND MONTH(i.incomeDate) = :month AND YEAR(i.incomeDate) = :year " +
            "ORDER BY i.incomeDate DESC")
    List<Income> findByUserIdAndMonthAndYear(
            @Param("userId") Long userId,
            @Param("month") int month,
            @Param("year") int year
    );
}
package com.testforge.backend.Repository;
import com.testforge.backend.entity.TestReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
@Repository
public interface TestRepository extends JpaRepository<TestReport, Long> {
    Optional<TestReport> findByReportId(String reportId);

}

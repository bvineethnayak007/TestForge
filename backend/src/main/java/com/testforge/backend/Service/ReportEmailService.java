package com.testforge.backend.Service;

import com.testforge.backend.Repository.TestRepository;
import com.testforge.backend.entity.TestReport;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ReportEmailService {
    private final JavaMailSender mailSender;
    private final TestRepository testRepository;

    public ReportEmailService(JavaMailSender mailSender, TestRepository testRepository) {
        this.mailSender = mailSender;
        this.testRepository = testRepository;
    }

    public int sendSelectedReports(String recipientEmail, List<Long> ids) throws MessagingException {
        List<TestReport> reports = testRepository.findAllById(ids);
        if (reports.isEmpty()) {
            return 0;
        }

        long passedCount = reports.stream()
                .filter(r -> "Passed".equalsIgnoreCase(r.getStatus()))
                .count();
        long failedCount = reports.size() - passedCount;

        String htmlBody = buildHtmlEmail(reports, passedCount, failedCount);
        String csvContent = buildCsvReport(reports);

        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, StandardCharsets.UTF_8.name());

        helper.setTo(recipientEmail);
        helper.setSubject("TestForge Report Summary (" + reports.size() + " selected)");
        helper.setText(htmlBody, true);

        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmm"));
        helper.addAttachment(
                "testforge_reports_" + timestamp + ".csv",
                new ByteArrayResource(csvContent.getBytes(StandardCharsets.UTF_8))
        );

        mailSender.send(mimeMessage);
        return reports.size();
    }

    private String buildHtmlEmail(List<TestReport> reports, long passedCount, long failedCount) {
        StringBuilder rows = new StringBuilder();
        for (TestReport r : reports) {
            boolean isPassed = "Passed".equalsIgnoreCase(r.getStatus());
            String badgeBg = isPassed ? "#dcfce7" : "#fee2e2";
            String badgeColor = isPassed ? "#15803d" : "#b91c1c";
            String statusText = r.getStatus() != null ? escapeHtml(r.getStatus()) : "Completed";
            String testName = r.getTestName() != null ? escapeHtml(r.getTestName()) : "API Test";

            rows.append("<tr>")
                    .append("<td style='padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;'>#").append(r.getId()).append("</td>")
                    .append("<td style='padding:10px 12px;border-bottom:1px solid #e2e8f0;'>").append(testName).append("</td>")
                    .append("<td style='padding:10px 12px;border-bottom:1px solid #e2e8f0;'>")
                    .append("<span style='display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;background:").append(badgeBg).append(";color:").append(badgeColor).append(";'>")
                    .append(statusText)
                    .append("</span>")
                    .append("</td>")
                    .append("</tr>");
        }

        return """
                <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f172a;">
                  <div style="background:#0f172a;color:#ffffff;padding:18px 22px;border-radius:10px 10px 0 0;">
                    <h2 style="margin:0;font-size:20px;">TestForge — Selected Test Reports</h2>
                    <p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">
                      Total: <strong>%d</strong> &nbsp;|&nbsp;
                      Passed: <strong style="color:#86efac;">%d</strong> &nbsp;|&nbsp;
                      Failed: <strong style="color:#fca5a5;">%d</strong>
                    </p>
                  </div>

                  <div style="border:1px solid #e2e8f0;border-top:none;border-radius:0 0 10px 10px;padding:20px;background:#ffffff;">
                    <table style="width:100%%;border-collapse:collapse;font-size:14px;">
                      <thead>
                        <tr style="background:#f8fafc;text-align:left;color:#475569;">
                          <th style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">ID</th>
                          <th style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">Test Name</th>
                          <th style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        %s
                      </tbody>
                    </table>
                    <p style="margin:16px 0 0;font-size:12px;color:#64748b;">
                      A CSV copy of these selected reports is also attached.
                    </p>
                  </div>
                </div>
                """.formatted(reports.size(), passedCount, failedCount, rows.toString());
    }

    private String buildCsvReport(List<TestReport> reports) {
        StringBuilder csv = new StringBuilder("ID,Test Name,Status\n");
        for (TestReport r : reports) {
            String name = r.getTestName() != null ? r.getTestName().replace("\"", "\"\"") : "API Test";
            String status = r.getStatus() != null ? r.getStatus().replace("\"", "\"\"") : "Completed";
            csv.append(r.getId()).append(",")
                    .append("\"").append(name).append("\",")
                    .append("\"").append(status).append("\"\n");
        }
        return csv.toString();
    }

    private String escapeHtml(String input) {
        return input
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }

}

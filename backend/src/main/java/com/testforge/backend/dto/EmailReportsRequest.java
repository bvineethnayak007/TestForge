package com.testforge.backend.dto;

import java.util.List;

public class EmailReportsRequest {

    private String recipientEmail;
    private List<Long> ids;

    public EmailReportsRequest() {
    }

    public EmailReportsRequest(String recipientEmail, List<Long> ids) {
        this.recipientEmail = recipientEmail;
        this.ids = ids;
    }

    public String getRecipientEmail() {
        return recipientEmail;
    }

    public void setRecipientEmail(String recipientEmail) {
        this.recipientEmail = recipientEmail;
    }

    public List<Long> getIds() {
        return ids;
    }

    public void setIds(List<Long> ids) {
        this.ids = ids;
    }
}
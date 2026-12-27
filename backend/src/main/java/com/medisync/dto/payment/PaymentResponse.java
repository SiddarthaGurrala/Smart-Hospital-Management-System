package com.medisync.dto.payment;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(

        Long paymentId,
        Long appointmentId,
        BigDecimal amount,
        String paymentMethod,
        String paymentStatus,
        String transactionId,
        LocalDateTime paymentDate

) {}
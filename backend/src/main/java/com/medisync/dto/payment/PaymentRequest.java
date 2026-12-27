package com.medisync.dto.payment;

import jakarta.validation.constraints.*;

public record PaymentRequest(

        @NotNull
        @Positive
        Long appointmentId,

        @NotBlank
        @Pattern(
            regexp = "UPI|CARD|CASH",
            message = "Invalid payment method"
        )
        String paymentMethod

) {}
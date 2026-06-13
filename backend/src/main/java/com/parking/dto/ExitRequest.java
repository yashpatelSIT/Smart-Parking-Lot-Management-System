package com.parking.dto;

import lombok.Data;

@Data
public class ExitRequest {
    private String ticketNumber;
    private String vehicleNumber;
}

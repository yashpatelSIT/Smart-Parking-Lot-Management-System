package com.parking.dto;

import com.parking.model.VehicleType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SpotRequest {
    @NotNull(message = "Floor number is required")
    private Integer floorNumber;

    @NotNull(message = "Spot number is required")
    private Integer spotNumber;

    @NotNull(message = "Spot type is required")
    private VehicleType spotType;
}

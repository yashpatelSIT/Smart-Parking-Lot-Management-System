package com.parking.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "pricing_rates")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PricingRate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_type", unique = true, nullable = false)
    private VehicleType vehicleType;

    @Column(name = "base_rate", nullable = false)
    private Double baseRate; // Rate for the 1st hour

    @Column(name = "additional_hourly_rate", nullable = false)
    private Double additionalHourlyRate; // Rate for each subsequent hour
}

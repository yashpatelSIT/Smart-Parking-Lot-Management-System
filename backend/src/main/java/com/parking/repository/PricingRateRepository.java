package com.parking.repository;

import com.parking.model.PricingRate;
import com.parking.model.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PricingRateRepository extends JpaRepository<PricingRate, Long> {
    Optional<PricingRate> findByVehicleType(VehicleType vehicleType);
}

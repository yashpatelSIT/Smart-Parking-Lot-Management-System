package com.parking.repository;

import com.parking.model.ParkingSpot;
import com.parking.model.SpotStatus;
import com.parking.model.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ParkingSpotRepository extends JpaRepository<ParkingSpot, Long> {
    
    // Finds the nearest available spot of a specific vehicle/spot type (sorted by floor ASC and spot number ASC)
    Optional<ParkingSpot> findFirstBySpotTypeAndStatusOrderByFloorFloorNumberAscSpotNumberAsc(VehicleType spotType, SpotStatus status);
    
    // Counts spots by status and type
    long countBySpotTypeAndStatus(VehicleType spotType, SpotStatus status);

    // Counts spots by status
    long countByStatus(SpotStatus status);

    // Fetch all spots for a floor
    List<ParkingSpot> findByFloorFloorNumber(Integer floorNumber);
}

package com.parking.service;

import com.parking.model.*;
import com.parking.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class AdminService {

    @Autowired
    private FloorRepository floorRepository;

    @Autowired
    private ParkingSpotRepository spotRepository;

    @Autowired
    private PricingRateRepository pricingRateRepository;

    public List<PricingRate> getPricingRates() {
        return pricingRateRepository.findAll();
    }

    @Transactional
    public PricingRate updatePricingRate(PricingRate updatedRate) {
        PricingRate rate = pricingRateRepository.findByVehicleType(updatedRate.getVehicleType())
                .orElseGet(() -> PricingRate.builder().vehicleType(updatedRate.getVehicleType()).build());
        
        rate.setBaseRate(updatedRate.getBaseRate());
        rate.setAdditionalHourlyRate(updatedRate.getAdditionalHourlyRate());
        
        return pricingRateRepository.save(rate);
    }

    @Transactional
    public Floor addFloor(Integer floorNumber) {
        Optional<Floor> existing = floorRepository.findByFloorNumber(floorNumber);
        if (existing.isPresent()) {
            throw new IllegalArgumentException("Floor " + floorNumber + " already exists!");
        }

        Floor floor = Floor.builder()
                .floorNumber(floorNumber)
                .build();
        Floor savedFloor = floorRepository.save(floor);

        // Add some default spots: 5 Cars, 5 Bikes, 2 Trucks
        for (int i = 1; i <= 5; i++) {
            addSpotToFloor(savedFloor, i, VehicleType.CAR);
        }
        for (int i = 6; i <= 10; i++) {
            addSpotToFloor(savedFloor, i, VehicleType.BIKE);
        }
        for (int i = 11; i <= 12; i++) {
            addSpotToFloor(savedFloor, i, VehicleType.TRUCK);
        }

        return savedFloor;
    }

    @Transactional
    public ParkingSpot addCustomSpot(Integer floorNumber, Integer spotNumber, VehicleType spotType) {
        Floor floor = floorRepository.findByFloorNumber(floorNumber)
                .orElseThrow(() -> new IllegalArgumentException("Floor " + floorNumber + " does not exist!"));

        // Check if spot number is already used on this floor
        boolean exists = floor.getSpots().stream()
                .anyMatch(s -> s.getSpotNumber().equals(spotNumber));
        if (exists) {
            throw new IllegalArgumentException("Spot number " + spotNumber + " already exists on Floor " + floorNumber);
        }

        return addSpotToFloor(floor, spotNumber, spotType);
    }

    private ParkingSpot addSpotToFloor(Floor floor, Integer spotNumber, VehicleType spotType) {
        ParkingSpot spot = ParkingSpot.builder()
                .floor(floor)
                .spotNumber(spotNumber)
                .spotType(spotType)
                .status(SpotStatus.AVAILABLE)
                .build();
        return spotRepository.save(spot);
    }
}

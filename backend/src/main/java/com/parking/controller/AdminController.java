package com.parking.controller;

import com.parking.dto.SpotRequest;
import com.parking.model.Floor;
import com.parking.model.ParkingSpot;
import com.parking.model.PricingRate;
import com.parking.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @GetMapping("/pricing-rates")
    public ResponseEntity<List<PricingRate>> getPricingRates() {
        List<PricingRate> rates = adminService.getPricingRates();
        return ResponseEntity.ok(rates);
    }

    @PutMapping("/pricing-rates")
    public ResponseEntity<PricingRate> updatePricingRate(@RequestBody PricingRate rate) {
        PricingRate updated = adminService.updatePricingRate(rate);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/floors")
    public ResponseEntity<Floor> addFloor(@RequestBody Map<String, Integer> request) {
        Integer floorNumber = request.get("floorNumber");
        if (floorNumber == null) {
            throw new IllegalArgumentException("floorNumber is required");
        }
        Floor floor = adminService.addFloor(floorNumber);
        return ResponseEntity.ok(floor);
    }

    @PostMapping("/spots")
    public ResponseEntity<ParkingSpot> addSpot(@Valid @RequestBody SpotRequest request) {
        ParkingSpot spot = adminService.addCustomSpot(
                request.getFloorNumber(),
                request.getSpotNumber(),
                request.getSpotType()
        );
        return ResponseEntity.ok(spot);
    }
}

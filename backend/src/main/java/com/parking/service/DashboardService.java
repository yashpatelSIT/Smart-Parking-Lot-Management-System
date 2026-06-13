package com.parking.service;

import com.parking.model.*;
import com.parking.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired
    private FloorRepository floorRepository;

    @Autowired
    private ParkingSpotRepository spotRepository;

    @Autowired
    private ParkingTicketRepository ticketRepository;

    public Map<String, Object> getAvailabilitySummary() {
        List<Floor> floors = floorRepository.findAll();
        List<ParkingSpot> spots = spotRepository.findAll();

        // Floor-wise availability
        List<Map<String, Object>> floorWise = floors.stream()
                .map(floor -> {
                    long totalSpots = floor.getSpots().size();
                    long availableSpots = floor.getSpots().stream()
                            .filter(s -> s.getStatus() == SpotStatus.AVAILABLE)
                            .count();
                    Map<String, Object> map = new HashMap<>();
                    map.put("floorNumber", floor.getFloorNumber());
                    map.put("totalSpots", totalSpots);
                    map.put("availableSpots", availableSpots);
                    return map;
                })
                .sorted(Comparator.comparingInt(m -> (Integer) m.get("floorNumber")))
                .collect(Collectors.toList());

        // Vehicle-wise availability
        Map<String, Object> vehicleWise = new HashMap<>();
        for (VehicleType type : VehicleType.values()) {
            long total = spots.stream().filter(s -> s.getSpotType() == type).count();
            long available = spots.stream()
                    .filter(s -> s.getSpotType() == type && s.getStatus() == SpotStatus.AVAILABLE)
                    .count();
            
            Map<String, Object> typeMap = new HashMap<>();
            typeMap.put("total", total);
            typeMap.put("available", available);
            vehicleWise.put(type.name(), typeMap);
        }

        // Current occupancy rate
        long totalSpots = spots.size();
        long occupiedSpots = spots.stream().filter(s -> s.getStatus() == SpotStatus.OCCUPIED).count();
        double occupancyPercentage = totalSpots > 0 ? ((double) occupiedSpots / totalSpots) * 100 : 0.0;

        Map<String, Object> summary = new HashMap<>();
        summary.put("floorWise", floorWise);
        summary.put("vehicleWise", vehicleWise);
        summary.put("totalSpots", totalSpots);
        summary.put("occupiedSpots", occupiedSpots);
        summary.put("availableSpots", totalSpots - occupiedSpots);
        summary.put("occupancyPercentage", Math.round(occupancyPercentage * 10.0) / 10.0);

        return summary;
    }

    public Map<String, Object> getAnalytics() {
        LocalDateTime startOfToday = LocalDateTime.of(LocalDate.now(), LocalTime.MIN);
        
        // 1. Total vehicles parked today (tickets with entryTime today)
        List<ParkingTicket> todayTickets = ticketRepository.findByEntryTimeAfter(startOfToday);
        long vehiclesToday = todayTickets.size();

        // 2. Total revenue generated today (sum of fees for tickets exited today)
        List<ParkingTicket> todayExits = ticketRepository.findByExitTimeAfter(startOfToday);
        double totalRevenueToday = todayExits.stream()
                .filter(t -> t.getFee() != null)
                .mapToDouble(ParkingTicket::getFee)
                .sum();

        // 3. Most used floor (floor with the most ticket entries ever)
        List<ParkingTicket> allTickets = ticketRepository.findAll();
        Map<Integer, Long> floorCounts = allTickets.stream()
                .collect(Collectors.groupingBy(t -> t.getSpot().getFloor().getFloorNumber(), Collectors.counting()));
        Integer mostUsedFloor = floorCounts.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse(1); // Default to floor 1 if empty

        // 4. Most used vehicle type (vehicle type with most tickets ever)
        Map<VehicleType, Long> typeCounts = allTickets.stream()
                .collect(Collectors.groupingBy(t -> t.getVehicle().getVehicleType(), Collectors.counting()));
        VehicleType mostUsedType = typeCounts.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse(VehicleType.CAR); // Default to CAR

        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalVehiclesParkedToday", vehiclesToday);
        analytics.put("totalRevenueGeneratedToday", totalRevenueToday);
        analytics.put("mostUsedFloor", mostUsedFloor);
        analytics.put("mostUsedVehicleType", mostUsedType);
        
        // Detailed revenue metrics for report
        analytics.put("revenueDaily", totalRevenueToday);
        analytics.put("revenueWeekly", calculateRevenuePeriod(7));
        analytics.put("revenueMonthly", calculateRevenuePeriod(30));

        return analytics;
    }

    private double calculateRevenuePeriod(int days) {
        LocalDateTime startTime = LocalDateTime.now().minusDays(days);
        List<ParkingTicket> periodTickets = ticketRepository.findByExitTimeAfter(startTime);
        return periodTickets.stream()
                .filter(t -> t.getFee() != null)
                .mapToDouble(ParkingTicket::getFee)
                .sum();
    }
}

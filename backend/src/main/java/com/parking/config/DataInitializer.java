package com.parking.config;

import com.parking.model.*;
import com.parking.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private FloorRepository floorRepository;

    @Autowired
    private ParkingSpotRepository spotRepository;

    @Autowired
    private PricingRateRepository pricingRateRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private ParkingTicketRepository ticketRepository;

    @Override
    public void run(String... args) throws Exception {
        // Only run if database is empty (primarily for H2, but safe for MySQL)
        if (floorRepository.count() == 0) {
            initializeData();
        }
    }

    private void initializeData() {
        System.out.println("Initializing smart parking system database with seed data...");

        // 1. Initialize Pricing Rates
        PricingRate bikeRate = PricingRate.builder()
                .vehicleType(VehicleType.BIKE)
                .baseRate(20.0)
                .additionalHourlyRate(10.0)
                .build();

        PricingRate carRate = PricingRate.builder()
                .vehicleType(VehicleType.CAR)
                .baseRate(50.0)
                .additionalHourlyRate(20.0)
                .build();

        PricingRate truckRate = PricingRate.builder()
                .vehicleType(VehicleType.TRUCK)
                .baseRate(100.0)
                .additionalHourlyRate(50.0)
                .build();

        pricingRateRepository.saveAll(Arrays.asList(bikeRate, carRate, truckRate));

        // 2. Initialize Floors & Spots
        Floor floor1 = Floor.builder().floorNumber(1).build();
        Floor floor2 = Floor.builder().floorNumber(2).build();
        Floor floor3 = Floor.builder().floorNumber(3).build();

        floorRepository.saveAll(Arrays.asList(floor1, floor2, floor3));

        createSpotsForFloor(floor1);
        createSpotsForFloor(floor2);
        createSpotsForFloor(floor3);

        // 3. Initialize Dummy Vehicles and Tickets
        // Retrieve some spots to park vehicles
        List<ParkingSpot> spots = spotRepository.findAll();
        
        ParkingSpot spotF1C1 = spots.stream()
                .filter(s -> s.getFloor().getFloorNumber() == 1 && s.getSpotType() == VehicleType.CAR && s.getSpotNumber() == 1)
                .findFirst().orElseThrow();
        ParkingSpot spotF1B6 = spots.stream()
                .filter(s -> s.getFloor().getFloorNumber() == 1 && s.getSpotType() == VehicleType.BIKE && s.getSpotNumber() == 6)
                .findFirst().orElseThrow();
        ParkingSpot spotF2T11 = spots.stream()
                .filter(s -> s.getFloor().getFloorNumber() == 2 && s.getSpotType() == VehicleType.TRUCK && s.getSpotNumber() == 11)
                .findFirst().orElseThrow();
        
        // Active Parking 1: Car entered 2 hours ago
        Vehicle activeCar = Vehicle.builder().vehicleNumber("KA-01-MJ-5005").vehicleType(VehicleType.CAR).build();
        vehicleRepository.save(activeCar);
        spotF1C1.setStatus(SpotStatus.OCCUPIED);
        spotRepository.save(spotF1C1);
        
        ParkingTicket activeTicket1 = ParkingTicket.builder()
                .ticketNumber("TKT-ACTIVE01")
                .vehicle(activeCar)
                .spot(spotF1C1)
                .entryTime(LocalDateTime.now().minusHours(2).minusMinutes(15))
                .build();
        ticketRepository.save(activeTicket1);

        // Active Parking 2: Bike entered 45 minutes ago
        Vehicle activeBike = Vehicle.builder().vehicleNumber("DL-03-SB-9988").vehicleType(VehicleType.BIKE).build();
        vehicleRepository.save(activeBike);
        spotF1B6.setStatus(SpotStatus.OCCUPIED);
        spotRepository.save(spotF1B6);
        
        ParkingTicket activeTicket2 = ParkingTicket.builder()
                .ticketNumber("TKT-ACTIVE02")
                .vehicle(activeBike)
                .spot(spotF1B6)
                .entryTime(LocalDateTime.now().minusMinutes(45))
                .build();
        ticketRepository.save(activeTicket2);

        // Active Parking 3: Truck entered 5 hours ago
        Vehicle activeTruck = Vehicle.builder().vehicleNumber("MH-12-TR-8888").vehicleType(VehicleType.TRUCK).build();
        vehicleRepository.save(activeTruck);
        spotF2T11.setStatus(SpotStatus.OCCUPIED);
        spotRepository.save(spotF2T11);

        ParkingTicket activeTicket3 = ParkingTicket.builder()
                .ticketNumber("TKT-ACTIVE03")
                .vehicle(activeTruck)
                .spot(spotF2T11)
                .entryTime(LocalDateTime.now().minusHours(5))
                .build();
        ticketRepository.save(activeTicket3);

        // Historical Parking 1: Car parked yesterday for 3 hours
        ParkingSpot spotF2C1 = spots.stream()
                .filter(s -> s.getFloor().getFloorNumber() == 2 && s.getSpotType() == VehicleType.CAR && s.getSpotNumber() == 1)
                .findFirst().orElseThrow();
        Vehicle histCar = Vehicle.builder().vehicleNumber("KA-51-AB-1234").vehicleType(VehicleType.CAR).build();
        vehicleRepository.save(histCar);
        
        ParkingTicket histTicket1 = ParkingTicket.builder()
                .ticketNumber("TKT-HIST01")
                .vehicle(histCar)
                .spot(spotF2C1)
                .entryTime(LocalDateTime.now().minusDays(1).minusHours(4))
                .exitTime(LocalDateTime.now().minusDays(1).minusHours(1))
                .fee(90.0) // 3 hours = 50 + 20 + 20
                .build();
        ticketRepository.save(histTicket1);

        // Historical Parking 2: Bike parked yesterday for 1 hour
        ParkingSpot spotF3B6 = spots.stream()
                .filter(s -> s.getFloor().getFloorNumber() == 3 && s.getSpotType() == VehicleType.BIKE && s.getSpotNumber() == 6)
                .findFirst().orElseThrow();
        Vehicle histBike = Vehicle.builder().vehicleNumber("MH-14-XY-6789").vehicleType(VehicleType.BIKE).build();
        vehicleRepository.save(histBike);

        ParkingTicket histTicket2 = ParkingTicket.builder()
                .ticketNumber("TKT-HIST02")
                .vehicle(histBike)
                .spot(spotF3B6)
                .entryTime(LocalDateTime.now().minusDays(1).minusHours(2))
                .exitTime(LocalDateTime.now().minusDays(1).minusHours(1))
                .fee(20.0) // 1 hour = 20
                .build();
        ticketRepository.save(histTicket2);

        // Historical Parking 3: Truck parked today morning for 2 hours
        ParkingSpot spotF1T11 = spots.stream()
                .filter(s -> s.getFloor().getFloorNumber() == 1 && s.getSpotType() == VehicleType.TRUCK && s.getSpotNumber() == 11)
                .findFirst().orElseThrow();
        Vehicle histTruck = Vehicle.builder().vehicleNumber("HR-55-AA-0099").vehicleType(VehicleType.TRUCK).build();
        vehicleRepository.save(histTruck);

        ParkingTicket histTicket3 = ParkingTicket.builder()
                .ticketNumber("TKT-HIST03")
                .vehicle(histTruck)
                .spot(spotF1T11)
                .entryTime(LocalDateTime.now().minusHours(8))
                .exitTime(LocalDateTime.now().minusHours(6))
                .fee(150.0) // 2 hours = 100 + 50
                .build();
        ticketRepository.save(histTicket3);

        System.out.println("Seed data initialization complete.");
    }

    private void createSpotsForFloor(Floor floor) {
        // Floor has 12 spots:
        // Spots 1-5: CAR
        // Spots 6-10: BIKE
        // Spots 11-12: TRUCK
        for (int i = 1; i <= 5; i++) {
            ParkingSpot spot = ParkingSpot.builder()
                    .floor(floor)
                    .spotNumber(i)
                    .spotType(VehicleType.CAR)
                    .status(SpotStatus.AVAILABLE)
                    .build();
            spotRepository.save(spot);
        }
        for (int i = 6; i <= 10; i++) {
            ParkingSpot spot = ParkingSpot.builder()
                    .floor(floor)
                    .spotNumber(i)
                    .spotType(VehicleType.BIKE)
                    .status(SpotStatus.AVAILABLE)
                    .build();
            spotRepository.save(spot);
        }
        for (int i = 11; i <= 12; i++) {
            ParkingSpot spot = ParkingSpot.builder()
                    .floor(floor)
                    .spotNumber(i)
                    .spotType(VehicleType.TRUCK)
                    .status(SpotStatus.AVAILABLE)
                    .build();
            spotRepository.save(spot);
        }
    }
}

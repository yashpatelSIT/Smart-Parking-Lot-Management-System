package com.parking.service;

import com.parking.dto.EntryRequest;
import com.parking.dto.ExitRequest;
import com.parking.dto.TicketResponse;
import com.parking.exception.NoParkingSpotAvailableException;
import com.parking.exception.TicketNotFoundException;
import com.parking.exception.VehicleAlreadyParkedException;
import com.parking.model.*;
import com.parking.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ParkingService {

    @Autowired
    private ParkingSpotRepository spotRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private ParkingTicketRepository ticketRepository;

    @Autowired
    private PricingRateRepository pricingRateRepository;

    @Transactional
    public TicketResponse registerVehicleEntry(EntryRequest request) {
        String vehicleNo = request.getVehicleNumber().trim().toUpperCase();
        VehicleType type = request.getVehicleType();

        // 1. Check if vehicle already has an active ticket (not exited)
        Optional<ParkingTicket> activeTicket = ticketRepository.findFirstByVehicleVehicleNumberAndExitTimeIsNullOrderByEntryTimeDesc(vehicleNo);
        if (activeTicket.isPresent()) {
            throw new VehicleAlreadyParkedException("Vehicle with number " + vehicleNo + " is already parked at Floor " 
                    + activeTicket.get().getSpot().getFloor().getFloorNumber() + ", Spot " 
                    + activeTicket.get().getSpot().getSpotNumber());
        }

        // 2. Find nearest available spot for this vehicle type (lowest Floor, lowest Spot number)
        ParkingSpot availableSpot = spotRepository.findFirstBySpotTypeAndStatusOrderByFloorFloorNumberAscSpotNumberAsc(type, SpotStatus.AVAILABLE)
                .orElseThrow(() -> new NoParkingSpotAvailableException("No available spots for vehicle type: " + type));

        // 3. Find or create Vehicle
        Vehicle vehicle = vehicleRepository.findByVehicleNumber(vehicleNo)
                .orElseGet(() -> vehicleRepository.save(Vehicle.builder()
                        .vehicleNumber(vehicleNo)
                        .vehicleType(type)
                        .build()));

        // 4. Update spot status to OCCUPIED
        availableSpot.setStatus(SpotStatus.OCCUPIED);
        spotRepository.save(availableSpot);

        // 5. Generate a unique ticket number
        String ticketNumber = "TKT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        // 6. Create and save ticket
        ParkingTicket ticket = ParkingTicket.builder()
                .ticketNumber(ticketNumber)
                .vehicle(vehicle)
                .spot(availableSpot)
                .entryTime(LocalDateTime.now())
                .build();

        ParkingTicket savedTicket = ticketRepository.save(ticket);
        return TicketResponse.fromEntity(savedTicket);
    }

    @Transactional
    public TicketResponse registerVehicleExit(ExitRequest request) {
        ParkingTicket ticket = null;

        if (request.getTicketNumber() != null && !request.getTicketNumber().trim().isEmpty()) {
            ticket = ticketRepository.findActiveTicketByQuery(request.getTicketNumber().trim().toUpperCase())
                    .orElseThrow(() -> new TicketNotFoundException("Active ticket not found for ticket number: " + request.getTicketNumber()));
        } else if (request.getVehicleNumber() != null && !request.getVehicleNumber().trim().isEmpty()) {
            ticket = ticketRepository.findFirstByVehicleVehicleNumberAndExitTimeIsNullOrderByEntryTimeDesc(request.getVehicleNumber().trim().toUpperCase())
                    .orElseThrow(() -> new TicketNotFoundException("Active ticket not found for vehicle number: " + request.getVehicleNumber()));
        } else {
            throw new IllegalArgumentException("Either ticket number or vehicle number must be provided");
        }

        // 1. Calculate duration and fee
        LocalDateTime exitTime = LocalDateTime.now();
        ticket.setExitTime(exitTime);

        long durationMinutes = Duration.between(ticket.getEntryTime(), exitTime).toMinutes();
        double hours = Math.ceil(durationMinutes / 60.0);
        if (hours < 1) {
            hours = 1; // Minimum 1 hour charge
        }

        double fee = calculateFee(ticket.getVehicle().getVehicleType(), (int) hours);
        ticket.setFee(fee);

        // 2. Mark spot as AVAILABLE
        ParkingSpot spot = ticket.getSpot();
        spot.setStatus(SpotStatus.AVAILABLE);
        spotRepository.save(spot);

        // 3. Save ticket details
        ParkingTicket savedTicket = ticketRepository.save(ticket);
        return TicketResponse.fromEntity(savedTicket);
    }

    public List<TicketResponse> searchTickets(String query) {
        if (query == null || query.trim().isEmpty()) {
            return ticketRepository.findByExitTimeIsNullOrderByEntryTimeDesc()
                    .stream()
                    .map(TicketResponse::fromEntity)
                    .collect(Collectors.toList());
        }

        String search = query.trim().toUpperCase();
        return ticketRepository.findAllTicketsByQuery(search)
                .stream()
                .map(TicketResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<TicketResponse> getHistory() {
        return ticketRepository.findByExitTimeIsNotNullOrderByExitTimeDesc()
                .stream()
                .map(TicketResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<TicketResponse> getActiveTickets() {
        return ticketRepository.findByExitTimeIsNullOrderByEntryTimeDesc()
                .stream()
                .map(TicketResponse::fromEntity)
                .collect(Collectors.toList());
    }

    private double calculateFee(VehicleType vehicleType, int hours) {
        // Fetch rate from DB or fall back to defaults
        PricingRate rate = pricingRateRepository.findByVehicleType(vehicleType)
                .orElseGet(() -> {
                    // Default fallbacks
                    double base = 50.0;
                    double add = 20.0;
                    if (vehicleType == VehicleType.BIKE) {
                        base = 20.0;
                        add = 10.0;
                    } else if (vehicleType == VehicleType.TRUCK) {
                        base = 100.0;
                        add = 50.0;
                    }
                    return PricingRate.builder()
                            .vehicleType(vehicleType)
                            .baseRate(base)
                            .additionalHourlyRate(add)
                            .build();
                });

        double fee = rate.getBaseRate();
        if (hours > 1) {
            fee += (hours - 1) * rate.getAdditionalHourlyRate();
        }
        return fee;
    }
}

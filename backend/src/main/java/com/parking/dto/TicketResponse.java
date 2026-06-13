package com.parking.dto;

import com.parking.model.ParkingTicket;
import com.parking.model.VehicleType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Duration;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TicketResponse {
    private String ticketNumber;
    private String vehicleNumber;
    private VehicleType vehicleType;
    private Integer floorNumber;
    private Integer spotNumber;
    private LocalDateTime entryTime;
    private LocalDateTime exitTime;
    private Double fee;
    private Long durationMinutes;
    private String formattedDuration;

    public static TicketResponse fromEntity(ParkingTicket ticket) {
        if (ticket == null) return null;

        Long durationMinutes = null;
        String formattedDuration = "N/A";
        
        LocalDateTime end = ticket.getExitTime() != null ? ticket.getExitTime() : LocalDateTime.now();
        if (ticket.getEntryTime() != null) {
            Duration duration = Duration.between(ticket.getEntryTime(), end);
            durationMinutes = duration.toMinutes();
            long hours = duration.toHours();
            long mins = duration.toMinutes() % 60;
            if (hours > 0) {
                formattedDuration = hours + "h " + mins + "m";
            } else {
                formattedDuration = mins + "m";
            }
        }

        return TicketResponse.builder()
                .ticketNumber(ticket.getTicketNumber())
                .vehicleNumber(ticket.getVehicle().getVehicleNumber())
                .vehicleType(ticket.getVehicle().getVehicleType())
                .floorNumber(ticket.getSpot().getFloor().getFloorNumber())
                .spotNumber(ticket.getSpot().getSpotNumber())
                .entryTime(ticket.getEntryTime())
                .exitTime(ticket.getExitTime())
                .fee(ticket.getFee())
                .durationMinutes(durationMinutes)
                .formattedDuration(formattedDuration)
                .build();
    }
}

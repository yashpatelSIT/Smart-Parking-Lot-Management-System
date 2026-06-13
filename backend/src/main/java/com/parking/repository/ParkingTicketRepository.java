package com.parking.repository;

import com.parking.model.ParkingTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ParkingTicketRepository extends JpaRepository<ParkingTicket, Long> {
    
    Optional<ParkingTicket> findByTicketNumber(String ticketNumber);

    // Finds the active ticket for a vehicle number
    Optional<ParkingTicket> findFirstByVehicleVehicleNumberAndExitTimeIsNullOrderByEntryTimeDesc(String vehicleNumber);

    // Search active tickets by ticket number OR vehicle number
    @Query("SELECT t FROM ParkingTicket t WHERE t.exitTime IS NULL AND (t.ticketNumber = :query OR t.vehicle.vehicleNumber = :query)")
    Optional<ParkingTicket> findActiveTicketByQuery(@Param("query") String query);

    // Search any ticket (active or history) by ticket number OR vehicle number
    @Query("SELECT t FROM ParkingTicket t WHERE t.ticketNumber = :query OR t.vehicle.vehicleNumber = :query ORDER BY t.entryTime DESC")
    List<ParkingTicket> findAllTicketsByQuery(@Param("query") String query);

    // Find all completed tickets
    List<ParkingTicket> findByExitTimeIsNotNullOrderByExitTimeDesc();

    // Find all active tickets
    List<ParkingTicket> findByExitTimeIsNullOrderByEntryTimeDesc();

    // Tickets entered after a certain time
    List<ParkingTicket> findByEntryTimeAfter(LocalDateTime dateTime);

    // Tickets exited after a certain time
    List<ParkingTicket> findByExitTimeAfter(LocalDateTime dateTime);
}

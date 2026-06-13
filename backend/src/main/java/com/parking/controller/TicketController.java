package com.parking.controller;

import com.parking.dto.EntryRequest;
import com.parking.dto.ExitRequest;
import com.parking.dto.TicketResponse;
import com.parking.service.ParkingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    @Autowired
    private ParkingService parkingService;

    @PostMapping("/entry")
    public ResponseEntity<TicketResponse> entry(@Valid @RequestBody EntryRequest request) {
        TicketResponse ticket = parkingService.registerVehicleEntry(request);
        return ResponseEntity.ok(ticket);
    }

    @PostMapping("/exit")
    public ResponseEntity<TicketResponse> exit(@RequestBody ExitRequest request) {
        TicketResponse ticket = parkingService.registerVehicleExit(request);
        return ResponseEntity.ok(ticket);
    }

    @GetMapping("/search")
    public ResponseEntity<List<TicketResponse>> search(@RequestParam(value = "query", required = false) String query) {
        List<TicketResponse> results = parkingService.searchTickets(query);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/history")
    public ResponseEntity<List<TicketResponse>> getHistory() {
        List<TicketResponse> history = parkingService.getHistory();
        return ResponseEntity.ok(history);
    }

    @GetMapping("/active")
    public ResponseEntity<List<TicketResponse>> getActive() {
        List<TicketResponse> active = parkingService.getActiveTickets();
        return ResponseEntity.ok(active);
    }
}

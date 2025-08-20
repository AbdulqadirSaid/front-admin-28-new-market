package com.example.new_market_spring_main.controllers;

import com.example.new_market_spring_main.models.Booking;
import com.example.new_market_spring_main.models.Customer;
import com.example.new_market_spring_main.models.MarketOwner;
import com.example.new_market_spring_main.services.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminStatsController {

    @Autowired private BookingService bookingService;
    @Autowired private MarketService marketService;
    @Autowired private MarketSpaceService marketSpaceService;
    @Autowired private CustomerService customerService;
    @Autowired private MarketOwnerService marketOwnerService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        // Count vendors per market
        long jumbiVendors = marketOwnerService.getAllMarketOwners().stream()
                .filter(o -> o.getMarkets().stream().anyMatch(m -> m.getName().equalsIgnoreCase("Jumbi")))
                .count();

        long mwanakwerekweVendors = marketOwnerService.getAllMarketOwners().stream()
                .filter(o -> o.getMarkets().stream().anyMatch(m -> m.getName().equalsIgnoreCase("Mwanakwerekwe")))
                .count();

        // Count products (market spaces) per market
        long jumbiProducts = marketSpaceService.getAllMarketSpaces().stream()
                .filter(s -> s.getMarket().getName().equalsIgnoreCase("Jumbi"))
                .count();

        long mwanakwerekweProducts = marketSpaceService.getAllMarketSpaces().stream()
                .filter(s -> s.getMarket().getName().equalsIgnoreCase("Mwanakwerekwe"))
                .count();

        // Pending orders per market (assumed status = PENDING)
        long jumbiPending = bookingService.getAllBookings().stream()
                .filter(b -> b.getMarketSpace().getMarket().getName().equalsIgnoreCase("Jumbi") && b.getStatus().equalsIgnoreCase("PENDING"))
                .count();

        long mwanakwerekwePending = bookingService.getAllBookings().stream()
                .filter(b -> b.getMarketSpace().getMarket().getName().equalsIgnoreCase("Mwanakwerekwe") && b.getStatus().equalsIgnoreCase("PENDING"))
                .count();

        // Count customers
        int totalCustomers = customerService.getAllCustomers().size();

        // New registrations today
        LocalDate today = LocalDate.now();
        long registrationsToday = customerService.getAllCustomers().stream()
                .filter(c -> c.getJoinedDate() != null && c.getJoinedDate().toLocalDate().isEqual(today))
                .count();

        // Revenue for current month
        YearMonth currentMonth = YearMonth.now();
        double jumbiRevenue = bookingService.getAllBookings().stream()
                .filter(b -> b.getMarketSpace().getMarket().getName().equalsIgnoreCase("Jumbi")
                        && b.getBookingDate().getMonth() == currentMonth.getMonth()
                        && b.getBookingDate().getYear() == currentMonth.getYear())
                .mapToDouble(b -> b.getTotalPrice()).sum();

        double mwanakwerekweRevenue = bookingService.getAllBookings().stream()
                .filter(b -> b.getMarketSpace().getMarket().getName().equalsIgnoreCase("Mwanakwerekwe")
                        && b.getBookingDate().getMonth() == currentMonth.getMonth()
                        && b.getBookingDate().getYear() == currentMonth.getYear())
                .mapToDouble(b -> b.getTotalPrice()).sum();

        stats.put("activeVendorsJumbi", jumbiVendors);
        stats.put("activeVendorsMwanakwerekwe", mwanakwerekweVendors);
        stats.put("productsJumbi", jumbiProducts);
        stats.put("productsMwanakwerekwe", mwanakwerekweProducts);
        stats.put("pendingOrdersJumbi", jumbiPending);
        stats.put("pendingOrdersMwanakwerekwe", mwanakwerekwePending);
        stats.put("totalCustomers", totalCustomers);
        stats.put("newRegistrationsToday", registrationsToday);
        stats.put("jumbiRevenueThisMonth", jumbiRevenue);
        stats.put("mwanakwerekweRevenueThisMonth", mwanakwerekweRevenue);

        return ResponseEntity.ok(stats);
    }
}

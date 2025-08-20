package com.example.new_market_spring_main.controllers;

import com.example.new_market_spring_main.models.MarketOwner;
import com.example.new_market_spring_main.services.MarketOwnerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/market-owners")
@CrossOrigin(origins = "http://localhost:3000")
public class MarketOwnerController {

    private final MarketOwnerService marketOwnerService;

    @Autowired
    public MarketOwnerController(MarketOwnerService marketOwnerService) {
        this.marketOwnerService = marketOwnerService;
    }

//    @PostMapping
//    public ResponseEntity<MarketOwner> createMarketOwner(@RequestBody MarketOwner marketOwner) {
//        MarketOwner createdOwner = marketOwnerService.createMarketOwner(marketOwner);
//        return new ResponseEntity<>(createdOwner, HttpStatus.CREATED);
//    }

    @PostMapping
    public ResponseEntity<MarketOwner> createMarketOwner(
            @RequestParam("name") String name,
            @RequestParam("email") String email,
            @RequestParam("username") String username,
            @RequestParam("password") String password,
            @RequestParam(value = "image", required = false) MultipartFile imageFile) {
        byte[] imageBytes = null;
        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                imageBytes = imageFile.getBytes();
            } catch (IOException e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
            }
        }
        MarketOwner marketOwner = new MarketOwner(name, email, username, password, imageBytes);
        MarketOwner createdMarketOwner = marketOwnerService.createMarketOwner(marketOwner);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdMarketOwner);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MarketOwner> getMarketOwner(@PathVariable Long id) {
        MarketOwner owner = marketOwnerService.getMarketOwnerById(id);
        return ResponseEntity.ok(owner);
    }

    @GetMapping
    public ResponseEntity<List<MarketOwner>> getAllMarketOwners() {
        List<MarketOwner> owners = marketOwnerService.getAllMarketOwners();
        return ResponseEntity.ok(owners);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MarketOwner> updateMarketOwner(
            @PathVariable Long id,
            @RequestBody MarketOwner ownerDetails) {
        MarketOwner updatedOwner = marketOwnerService.updateMarketOwner(id, ownerDetails);
        return ResponseEntity.ok(updatedOwner);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<MarketOwner> updateStatus(
            @PathVariable Long id,
            @RequestBody String status) {
        MarketOwner updatedOwner = marketOwnerService.updateStatus(id, status);
        return ResponseEntity.ok(updatedOwner);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMarketOwner(@PathVariable Long id) {
        marketOwnerService.deleteMarketOwner(id);
        return ResponseEntity.noContent().build();
    }
}

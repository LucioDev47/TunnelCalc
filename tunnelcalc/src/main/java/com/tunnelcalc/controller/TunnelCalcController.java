package com.tunnelcalc.controller;

import com.tunnelcalc.model.CalculationRequest;
import com.tunnelcalc.model.CalculationResult;
import com.tunnelcalc.service.TunnelCalcService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class TunnelCalcController {

    private final TunnelCalcService service;

    public TunnelCalcController(TunnelCalcService service) {
        this.service = service;
    }

    /**
     * Recibe los parámetros del formulario y devuelve los 4 indicadores
     * más los puntos de la gráfica Cobb-Douglas.
     *
     * POST /api/calculate
     * Content-Type: application/json
     */
    @PostMapping("/calculate")
    public ResponseEntity<?> calculate(@RequestBody CalculationRequest request) {
        try {
            CalculationResult result = service.calculate(request);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}

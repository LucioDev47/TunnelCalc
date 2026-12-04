package com.tunnelcalc.service;

import com.tunnelcalc.model.CalculationRequest;
import com.tunnelcalc.model.CalculationResult;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class TunnelCalcService {

    /**
     * Ejecuta las cuatro fórmulas del modelo TunnelCalc y genera
     * los puntos de la gráfica Cobb-Douglas.
     */
    public CalculationResult calculate(CalculationRequest req) {

        // ── 1. Factor A según tipo de terreno (Tabla 3) ───────────────────────
        double A = resolveA(req.getTerrainType());

        // ── 2. α y β según método constructivo (Tabla 4) ─────────────────────
        double[] exponents = resolveExponents(req.getMethod());
        double alpha = exponents[0];
        double beta  = exponents[1];

        // ── 3. Volumen del túnel – Ec. (1) ────────────────────────────────────
        // V_túnel = (r² × π × L + 4 × h × r × L) / 2
        double r = req.getR();
        double h = req.getH();
        double L = req.getTunnelL();

        double volumeNumerator = (r * r * Math.PI * L) + (4 * h * r * L);
        double tunnelVolume    = volumeNumerator / 2.0;

        // ── 4. Tasa de producción Cobb-Douglas – Ec. (2) ─────────────────────
        // Q = A · workers^α · K^β
        double workers  = req.getWorkers();
        double machinery = req.getMachinery();

        double Q = A * Math.pow(workers, alpha) * Math.pow(machinery, beta);

        // ── 5. Tiempo de excavación – Ec. (3) y (4) ──────────────────────────
        // T_horas = V_túnel / Q
        // T = ⌈T_horas / Td⌉
        double Td      = req.getWorkdayHours();
        double tHours  = tunnelVolume / Q;
        int    tDays   = (int) Math.ceil(tHours / Td);

        // ── 6. Costo total de mano de obra – Ec. (5) ─────────────────────────
        // C_co = workers × T × Sd
        double Sd       = req.getDailyWage();
        double laborCost = workers * tDays * Sd;

        // ── 7. Puntos para la gráfica: Q vs número de trabajadores ────────────
        // Rango: de 1 hasta max(50, workers×2), K fijo al valor del request
        int maxWorkers = Math.max(50, req.getWorkers() * 2);
        List<Double> chartX = new ArrayList<>();
        List<Double> chartY = new ArrayList<>();

        for (int w = 1; w <= maxWorkers; w++) {
            chartX.add((double) w);
            chartY.add(A * Math.pow(w, alpha) * Math.pow(machinery, beta));
        }

        // ── 8. Armar respuesta ────────────────────────────────────────────────
        CalculationResult result = new CalculationResult();
        result.setTunnelVolume(round2(tunnelVolume));
        result.setProductionRate(round2(Q));
        result.setExcavationDays(tDays);
        result.setLaborCost(round2(laborCost));
        result.setAFactor(A);
        result.setAlpha(alpha);
        result.setBeta(beta);
        result.setChartWorkers(chartX);
        result.setChartQ(chartY);

        return result;
    }

    // ── Tablas de referencia ──────────────────────────────────────────────────

    /** Tabla 3: factor A según tipo de terreno. */
    private double resolveA(String terrainType) {
        return switch (terrainType) {
            case "soft"     -> 12.0;
            case "mixed"    -> 8.5;
            case "softRock" -> 4.0;
            case "hardRock" -> 2.5;
            default -> throw new IllegalArgumentException(
                    "Tipo de terreno desconocido: " + terrainType);
        };
    }

    /** Tabla 4: [α, β] según método constructivo. */
    private double[] resolveExponents(String method) {
        return switch (method) {
            case "manual"      -> new double[]{0.75, 0.25};
            case "semi"        -> new double[]{0.50, 0.50};
            case "mechanized"  -> new double[]{0.25, 0.75};
            case "automated"   -> new double[]{0.10, 0.90};
            default -> throw new IllegalArgumentException(
                    "Método constructivo desconocido: " + method);
        };
    }

    /** Redondea a 2 decimales. */
    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}

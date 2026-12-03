package com.tunnelcalc.model;

import java.util.List;

/**
 * Datos de salida devueltos al frontend.
 *
 * Incluye los 4 indicadores calculados y los puntos de la gráfica
 * Cobb-Douglas (Q vs workers, con K fijo en el valor ingresado).
 */
public class CalculationResult {

    private double tunnelVolume;    // V_túnel  (m³)
    private double productionRate;  // Q        (m³/hora)
    private int    excavationDays;  // T        (días)
    private double laborCost;       // C_co     (USD)

    // Valores resueltos desde los selects (para mostrar en la UI)
    private double aFactor;         // Factor de productividad A
    private double alpha;           // Elasticidad trabajo α
    private double beta;            // Elasticidad maquinaria β

    // Puntos de la gráfica: Q en función del número de trabajadores
    // con K = machinery del request (K fijo)
    private List<Double> chartWorkers;  // eje X
    private List<Double> chartQ;        // eje Y

    // ── Getters & Setters ─────────────────────────────────────────────────────

    public double getTunnelVolume()              { return tunnelVolume; }
    public void   setTunnelVolume(double v)      { this.tunnelVolume = v; }

    public double getProductionRate()            { return productionRate; }
    public void   setProductionRate(double q)    { this.productionRate = q; }

    public int    getExcavationDays()            { return excavationDays; }
    public void   setExcavationDays(int t)       { this.excavationDays = t; }

    public double getLaborCost()                 { return laborCost; }
    public void   setLaborCost(double c)         { this.laborCost = c; }

    public double getAFactor()                   { return aFactor; }
    public void   setAFactor(double a)           { this.aFactor = a; }

    public double getAlpha()                     { return alpha; }
    public void   setAlpha(double alpha)         { this.alpha = alpha; }

    public double getBeta()                      { return beta; }
    public void   setBeta(double beta)           { this.beta = beta; }

    public List<Double> getChartWorkers()                { return chartWorkers; }
    public void         setChartWorkers(List<Double> x)  { this.chartWorkers = x; }

    public List<Double> getChartQ()                      { return chartQ; }
    public void         setChartQ(List<Double> y)        { this.chartQ = y; }
}

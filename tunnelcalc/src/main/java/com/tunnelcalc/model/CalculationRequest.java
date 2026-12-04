package com.tunnelcalc.model;

/**
 * Parámetros de entrada enviados por el frontend.
 *
 * Fórmulas aplicadas (ver documento TunnelCalc):
 *   V_tunel  = (r² × π × L + 4 × h × r × L) / 2        (Ec. 1)
 *   Q        = A · workers^α · K^β                       (Ec. 2 – Cobb-Douglas)
 *   T_horas  = V_tunel / Q                               (Ec. 3)
 *   T        = ⌈T_horas / Td⌉                            (Ec. 4)
 *   Cco      = workers × T × Sd                          (Ec. 5)
 *
 * Nota: se usa "workers" para L (mano de obra) a fin de evitar
 * colisión de nombres con el campo L (longitud) del túnel.
 */
public class CalculationRequest {

    // --- Dimensiones del túnel ---
    private double r;          // Radio bóveda (m)
    private double h;          // Altura lateral (m)
    private double tunnelL;    // Longitud total (m)  → L_túnel en el documento

    // --- Tipo de terreno → asigna A automáticamente ---
    // Valores: "soft" (12), "mixed" (8.5), "softRock" (4), "hardRock" (2.5)
    private String terrainType;

    // --- Cantidades en obra ---
    private int workers;       // L en Cobb-Douglas (trabajadores)
    private int machinery;     // K en Cobb-Douglas (máquinas)

    // --- Método constructivo → asigna α y β automáticamente ---
    // Valores: "manual" (α=0.75,β=0.25), "semi" (0.50,0.50),
    //          "mechanized" (0.25,0.75), "automated" (0.10,0.90)
    private String method;

    // --- Jornada y salario ---
    private double workdayHours;  // Td (horas/día)
    private double dailyWage;     // Sd (USD/día)

    // ── Getters & Setters ─────────────────────────────────────────────────────

    public double getR()                 { return r; }
    public void   setR(double r)         { this.r = r; }

    public double getH()                 { return h; }
    public void   setH(double h)         { this.h = h; }

    public double getTunnelL()           { return tunnelL; }
    public void   setTunnelL(double l)   { this.tunnelL = l; }

    public String getTerrainType()               { return terrainType; }
    public void   setTerrainType(String t)        { this.terrainType = t; }

    public int    getWorkers()                   { return workers; }
    public void   setWorkers(int w)              { this.workers = w; }

    public int    getMachinery()                 { return machinery; }
    public void   setMachinery(int k)            { this.machinery = k; }

    public String getMethod()                    { return method; }
    public void   setMethod(String m)            { this.method = m; }

    public double getWorkdayHours()              { return workdayHours; }
    public void   setWorkdayHours(double td)     { this.workdayHours = td; }

    public double getDailyWage()                 { return dailyWage; }
    public void   setDailyWage(double sd)        { this.dailyWage = sd; }
}

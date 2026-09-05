package com.salutia.enums;

// Códigos dados pelo utilizador: M Mensal, A Anual. A coluna client_recurrents.interval fica
// VARCHAR(2) para admitir "3M" (Trimestral) no futuro; um código ainda não suportado resolve
// para UNKNOWN em vez de rebentar.
public enum RecurrentInterval {

    MONTHLY("M"),
    ANNUAL("A"),
    UNKNOWN("UNKNOWN");

    private final String code;

    RecurrentInterval(String code) {
        this.code = code;
    }

    public String getCode() {
        return code;
    }

    public static RecurrentInterval fromCode(String code) {
        if (code == null) {
            return null;
        }
        for (RecurrentInterval interval : values()) {
            if (interval.code.equals(code)) {
                return interval;
            }
        }
        return UNKNOWN;
    }
}

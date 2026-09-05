package com.salutia.enums;

// Códigos dados pelo utilizador: DD Débito Direto, MB Multibanco, MBWAY MB WAY, TPA TPA.
// A coluna client_payments.method é VARCHAR(32), por isso o código aqui é String, não short.
public enum PaymentMethod {

    DD("DD"),
    MB("MB"),
    MBWAY("MBWAY"),
    TPA("TPA"),
    UNKNOWN("UNKNOWN");

    private final String code;

    PaymentMethod(String code) {
        this.code = code;
    }

    public String getCode() {
        return code;
    }

    public static PaymentMethod fromCode(String code) {
        if (code == null) {
            return null;
        }
        for (PaymentMethod method : values()) {
            if (method.code.equals(code)) {
                return method;
            }
        }
        return UNKNOWN;
    }
}

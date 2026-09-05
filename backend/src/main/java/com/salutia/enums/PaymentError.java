package com.salutia.enums;

// Códigos dados pelo utilizador: 0 No Error, 1 Timeout, 2 No Funds, 3 Revogation, 4 Other.
public enum PaymentError {

    NONE((short) 0),
    TIMEOUT((short) 1),
    NO_FUNDS((short) 2),
    REVOCATION((short) 3),
    OTHER((short) 4),
    UNKNOWN((short) -1);

    private final short code;

    PaymentError(short code) {
        this.code = code;
    }

    public short getCode() {
        return code;
    }

    public static PaymentError fromCode(Short code) {
        if (code == null) {
            return null;
        }
        for (PaymentError error : values()) {
            if (error.code == code) {
                return error;
            }
        }
        return UNKNOWN;
    }
}

package com.salutia.enums;

// Códigos dados pelo utilizador: 1 Await, 2 Paid, 3 Unpaid. A coluna client_payments.status tem
// DEFAULT 0 e o 0 não corresponde a nenhum destes estados — fromCode(0) cai em UNKNOWN; o seed
// nunca escreve 0.
public enum PaymentStatus {

    AWAITING((short) 1),
    PAID((short) 2),
    UNPAID((short) 3),
    UNKNOWN((short) -1);

    private final short code;

    PaymentStatus(short code) {
        this.code = code;
    }

    public short getCode() {
        return code;
    }

    public static PaymentStatus fromCode(Short code) {
        if (code == null) {
            return null;
        }
        for (PaymentStatus status : values()) {
            if (status.code == code) {
                return status;
            }
        }
        return UNKNOWN;
    }
}

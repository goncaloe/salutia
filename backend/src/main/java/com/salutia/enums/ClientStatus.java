package com.salutia.enums;

// Códigos conhecidos: só o ACTIVE (1) está confirmado (FakeClientFactory usa sempre este valor).
// CANCELED (0) e WAIT_VALIDATION (2) são suposição a validar com o negócio antes de produção.
public enum ClientStatus {

    // O code está mapeado na tabela da bd como short
    CANCELED((short) 0),
    ACTIVE((short) 1),
    WAIT_VALIDATION((short) 2),
    UNKNOWN((short) -1);

    private final short code;

    ClientStatus(short code) {
        this.code = code;
    }

    public short getCode() {
        return code;
    }

    public static ClientStatus fromCode(Short code) {
        if (code == null) {
            return null;
        }
        for (ClientStatus status : values()) {
            if (status.code == code) {
                return status;
            }
        }
        return UNKNOWN;
    }
}

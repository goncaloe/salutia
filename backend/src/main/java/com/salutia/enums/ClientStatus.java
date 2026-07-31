package com.salutia.enums;

// Códigos conhecidos: só o ACTIVE (1) está confirmado (FakeClientFactory usa sempre este valor).
// CANCELED (0) e WAIT_VALIDATION (2) são suposição a validar com o negócio antes de produção.
public enum ClientStatus {

    // O code está mapeado na tabela da bd como short
    CANCELED((short) 0, "Cancelado"),
    ACTIVE((short) 1, "Activo"),
    WAIT_VALIDATION((short) 2, "Espera Validação"),
    UNKNOWN((short) -1, "Desconhecido");

    private final short code;
    private final String label;

    ClientStatus(short code, String label) {
        this.code = code;
        this.label = label;
    }

    public short getCode() {
        return code;
    }

    public String getLabel() {
        return label;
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

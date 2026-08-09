package com.salutia.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ClientAddressDto {

    private String street;
    private String house;
    private String zipcode;
    private String city;
    private String location;
    private String district;
}

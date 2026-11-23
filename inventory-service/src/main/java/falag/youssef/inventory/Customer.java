package falag.youssef.inventory;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class Customer {
    @Id
    private String id;
    private String name;
    private String city;
    private String email;

    public String getId() { return id; }
    public String getName() { return name; }
    public String getCity() { return city; }
    public String getEmail() { return email; }
}

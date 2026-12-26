# Hướng dẫn triển khai RESTful API với Spring Boot 3, DDD, Hexagonal Architecture & Modulith

Tài liệu này cung cấp hướng dẫn chi tiết để xây dựng một RESTful API tuân thủ **Domain-Driven Design (DDD)**, **Hexagonal Architecture (Ports and Adapters)** và **ranh giới Modular Monolith** rõ ràng giữa các module (`product`, `order`).

## 🛠 Tech Stack

- **Java 21**: Tận dụng `record`, pattern matching, immutability.
- **Spring Boot 3**: Framework cốt lõi (namespace `jakarta.*`).
- **Spring Data JPA & Hibernate 6**: Quản lý thao tác cơ sở dữ liệu.
- **MySQL**: Cơ sở dữ liệu quan hệ.
- **MapStruct**: Mapping object tách biệt theo từng adapter.
- **Jakarta Validation**: Kiểm tra dữ liệu đầu vào tại tầng Web.
- **Spring ApplicationEventPublisher & `@TransactionalEventListener`**: Triển khai Domain/Application Event an toàn với transaction.

---

## 📁 Cấu trúc thư mục (Project Structure)

Mỗi module tách biệt thành 4 vùng rõ ràng: **`api`** (cửa ngõ công khai duy nhất cho module khác), **`domain`**, **`application`** và **`infrastructure`**.

```text
src/main/java/com/example/demo
├── product
│   ├── api                             # Public API duy nhất cho các module khác gọi vào
│   │   ├── ProductFacade.java          # Facade interface (chọn lọc các Use Case chia sẻ)
│   │   ├── ProductSummaryDto.java      # Immutable record (KHÔNG trả Domain/JPA Entity)
│   │   └── ProductCreatedEvent.java    # Event công khai phát ra cho module khác lắng nghe
│   │
│   ├── domain                          # Core Business Logic (KHÔNG phụ thuộc framework)
│   │   ├── model
│   │   │   └── Product.java            # Domain Entity (giữ chặt invariant, không public setter)
│   │   ├── exception
│   │   │   └── InvalidProductException.java
│   │   ├── event
│   │   │   └── DomainEvent.java        # Marker interface cho domain event
│   │   └── repository
│   │       └── ProductRepository.java  # Outbound Port cho tầng lưu trữ
│   │
│   ├── application                     # Use Cases & Application Logic
│   │   ├── port
│   │   │   ├── in                      # Inbound Ports nội bộ (Web/CLI của chính product)
│   │   │   │   ├── CreateProductCommand.java
│   │   │   │   ├── CreateProductUseCase.java
│   │   │   │   └── GetProductUseCase.java
│   │   │   └── out                     # Outbound Ports (hạ tầng/external ngoài DB)
│   │   │       └── EventPublisherPort.java
│   │   └── service                     # Thực thi Use Case & Facade
│   │       ├── ProductService.java
│   │       └── ProductFacadeImpl.java
│   │
│   └── infrastructure                  # Adapters (Phụ thuộc Spring, JPA, Web)
│       ├── adapter
│       │   ├── in                      # Driving / Inbound Adapters (kích hoạt lõi)
│       │   │   ├── web
│       │   │   │   ├── dto
│       │   │   │   │   ├── CreateProductRequest.java
│       │   │   │   │   └── ProductResponse.java
│       │   │   │   ├── ProductWebMapper.java
│       │   │   │   └── ProductController.java
│       │   │   └── event
│       │   │       └── ProductEventListener.java
│       │   └── out                     # Driven / Outbound Adapters (được lõi gọi ra)
│       │       ├── persistence
│       │       │   ├── ProductJpaEntity.java
│       │       │   ├── SpringDataProductRepository.java
│       │       │   ├── ProductPersistenceMapper.java
│       │       │   └── ProductPersistenceAdapter.java
│       │       └── event
│       │           └── SpringEventPublisherAdapter.java
│       └── config
│
└── order                               # Module khác muốn tái sử dụng nghiệp vụ của product
    ├── application
    │   └── port
    │       └── out
    │           └── ProductCatalogPort.java
    └── infrastructure
        └── adapter
            └── out
                └── product
                    └── ProductCatalogAdapter.java
```

> **Quy tắc phụ thuộc bắt buộc:**
>
> - Bên trong một module: `infrastructure → application → domain`.
> - Giữa các module: `order` **chỉ được import** từ `com.example.demo.product.api.*`, tuyệt đối không import `domain`, `application` hay `infrastructure` của `product`.

---

## 1. Module `product` — Public API Layer (`api/`)

Đây là cửa ngõ duy nhất mà các module khác (như `order`) được phép phụ thuộc vào. Chỉ chứa `interface` và các `record` bất biến.

**`ProductSummaryDto.java`**

```java
package com.example.demo.product.api;

import java.math.BigDecimal;
import java.util.UUID;

public record ProductSummaryDto(UUID id, String name, BigDecimal price) {}
```

**`ProductCreatedEvent.java`**

```java
package com.example.demo.product.api;

import com.example.demo.product.domain.event.DomainEvent;
import java.util.UUID;

// Immutable event dùng chung cho module nội bộ lẫn module khác lắng nghe
public record ProductCreatedEvent(UUID productId, String name) implements DomainEvent {}
```

**`ProductFacade.java`**

```java
package com.example.demo.product.api;

import java.util.Optional;
import java.util.UUID;

public interface ProductFacade {
  Optional<ProductSummaryDto> findById(UUID productId);
}
```

---

## 2. Module `product` — Domain Layer (`domain/`)

Lớp này chứa business logic nguyên thủy, **không được có bất kỳ annotation nào của Spring hay JPA**.

**`InvalidProductException.java`**

```java
package com.example.demo.product.domain.exception;

public class InvalidProductException extends RuntimeException {

  public InvalidProductException(String message) {
    super(message);
  }
}
```

**`DomainEvent.java`**

```java
package com.example.demo.product.domain.event;

public interface DomainEvent {}
```

**`Product.java`**

```java
package com.example.demo.product.domain.model;

import com.example.demo.product.domain.exception.InvalidProductException;
import java.math.BigDecimal;
import java.util.UUID;

public class Product {

  private final UUID id;
  private String name;
  private BigDecimal price;

  public Product(UUID id, String name, BigDecimal price) {
    if (id == null) {
      throw new InvalidProductException("Product ID must not be null");
    }
    if (name == null || name.isBlank()) {
      throw new InvalidProductException("Product name must not be blank");
    }
    validatePrice(price);
    this.id = id;
    this.name = name;
    this.price = price;
  }

  // Thay đổi trạng thái qua method mang ý nghĩa nghiệp vụ, KHÔNG mở public setter
  public void changePrice(BigDecimal newPrice) {
    validatePrice(newPrice);
    this.price = newPrice;
  }

  private void validatePrice(BigDecimal price) {
    if (price == null || price.compareTo(BigDecimal.ZERO) <= 0) {
      throw new InvalidProductException("Price must be greater than zero");
    }
  }

  public UUID getId() {
    return id;
  }

  public String getName() {
    return name;
  }

  public BigDecimal getPrice() {
    return price;
  }
}
```

**`ProductRepository.java` (Outbound Port cho DB)**

```java
package com.example.demo.product.domain.repository;

import com.example.demo.product.domain.model.Product;
import java.util.Optional;
import java.util.UUID;

public interface ProductRepository {
  Product save(Product product);
  Optional<Product> findById(UUID id);
}
```

---

## 3. Module `product` — Application Layer (`application/`)

Lớp này điều phối các domain model, định nghĩa các Use Case nội bộ (Inbound Port) và các Outbound Port hạ tầng.

> **Lưu ý thực tế với Spring Boot:** Theo lý thuyết thuần túy, tầng Application không dính framework; nhưng trong dự án Spring Boot, việc đặt `@Service` và `@Transactional` ngay trên class triển khai Use Case là lựa chọn thực dụng phổ biến giúp giảm boilerplate cấu hình Bean thủ công.

### 3.1 Inbound Ports (`application/port/in/`)

**`CreateProductCommand.java`**

```java
package com.example.demo.product.application.port.in;

import java.math.BigDecimal;

public record CreateProductCommand(String name, BigDecimal price) {}
```

**`CreateProductUseCase.java`**

```java
package com.example.demo.product.application.port.in;

import com.example.demo.product.domain.model.Product;

public interface CreateProductUseCase {
  Product createProduct(CreateProductCommand command);
}
```

**`GetProductUseCase.java`**

```java
package com.example.demo.product.application.port.in;

import com.example.demo.product.domain.model.Product;
import java.util.Optional;
import java.util.UUID;

public interface GetProductUseCase {
  Optional<Product> getProductById(UUID id);
}
```

### 3.2 Outbound Ports (`application/port/out/`)

**`EventPublisherPort.java`**

```java
package com.example.demo.product.application.port.out;

import com.example.demo.product.domain.event.DomainEvent;

public interface EventPublisherPort {
  void publish(DomainEvent event);
}
```

### 3.3 Application Services (`application/service/`)

**`ProductService.java`**

```java
package com.example.demo.product.application.service;

import com.example.demo.product.api.ProductCreatedEvent;
import com.example.demo.product.application.port.in.CreateProductCommand;
import com.example.demo.product.application.port.in.CreateProductUseCase;
import com.example.demo.product.application.port.in.GetProductUseCase;
import com.example.demo.product.application.port.out.EventPublisherPort;
import com.example.demo.product.domain.model.Product;
import com.example.demo.product.domain.repository.ProductRepository;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService implements CreateProductUseCase, GetProductUseCase {

  private final ProductRepository productRepository;
  private final EventPublisherPort eventPublisher;

  public ProductService(ProductRepository productRepository, EventPublisherPort eventPublisher) {
    this.productRepository = productRepository;
    this.eventPublisher = eventPublisher;
  }

  @Override
  @Transactional
  public Product createProduct(CreateProductCommand command) {
    // 1. Tạo Domain Entity (mọi invariant được kiểm tra ngay trong constructor)
    Product newProduct = new Product(UUID.randomUUID(), command.name(), command.price());

    // 2. Lưu thông qua Outbound Port (DIP)
    Product savedProduct = productRepository.save(newProduct);

    // 3. Phát Event (listener chỉ chạy sau khi transaction commit thành công)
    eventPublisher.publish(new ProductCreatedEvent(savedProduct.getId(), savedProduct.getName()));

    return savedProduct;
  }

  @Override
  @Transactional(readOnly = true)
  public Optional<Product> getProductById(UUID id) {
    return productRepository.findById(id);
  }
}
```

**`ProductFacadeImpl.java` (Triển khai Public API bằng cách ủy quyền lại Use Case nội bộ)**

```java
package com.example.demo.product.application.service;

import com.example.demo.product.api.ProductFacade;
import com.example.demo.product.api.ProductSummaryDto;
import com.example.demo.product.application.port.in.GetProductUseCase;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class ProductFacadeImpl implements ProductFacade {

  private final GetProductUseCase getProductUseCase;

  public ProductFacadeImpl(GetProductUseCase getProductUseCase) {
    this.getProductUseCase = getProductUseCase;
  }

  @Override
  public Optional<ProductSummaryDto> findById(UUID productId) {
    return getProductUseCase
      .getProductById(productId)
      .map((p) -> new ProductSummaryDto(p.getId(), p.getName(), p.getPrice()));
  }
}
```

---

## 4. Module `product` — Infrastructure Layer (`infrastructure/`)

### 4.1 Persistence Adapter (`adapter/out/persistence/`)

**`ProductJpaEntity.java`**

```java
package com.example.demo.product.infrastructure.adapter.out.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.data.domain.Persistable;

@Entity
@Table(name = "products")
public class ProductJpaEntity implements Persistable<UUID> {

  @Id
  @Column(columnDefinition = "BINARY(16)")
  private UUID id;

  @Column(nullable = false)
  private String name;

  @Column(nullable = false)
  private BigDecimal price;

  // Giúp Spring Data JPA gọi persist() thay vì SELECT trước rồi merge() khi UUID được gán sẵn
  @Transient
  private boolean isNew = true;

  public ProductJpaEntity() {}

  public ProductJpaEntity(UUID id, String name, BigDecimal price) {
    this.id = id;
    this.name = name;
    this.price = price;
  }

  @Override
  public UUID getId() {
    return id;
  }

  @Override
  public boolean isNew() {
    return isNew;
  }

  @PostPersist
  @PostLoad
  void markNotNew() {
    this.isNew = false;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public BigDecimal getPrice() {
    return price;
  }

  public void setPrice(BigDecimal price) {
    this.price = price;
  }
}
```

**`SpringDataProductRepository.java`**

```java
package com.example.demo.product.infrastructure.adapter.out.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataProductRepository extends JpaRepository<ProductJpaEntity, UUID> {}
```

**`ProductPersistenceMapper.java` (Mapper riêng cho Persistence)**

```java
package com.example.demo.product.infrastructure.adapter.out.persistence;

import com.example.demo.product.domain.model.Product;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ProductPersistenceMapper {
  ProductJpaEntity toJpaEntity(Product product);
  Product toDomainEntity(ProductJpaEntity jpaEntity);
}
```

**`ProductPersistenceAdapter.java`**

```java
package com.example.demo.product.infrastructure.adapter.out.persistence;

import com.example.demo.product.domain.model.Product;
import com.example.demo.product.domain.repository.ProductRepository;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class ProductPersistenceAdapter implements ProductRepository {

  private final SpringDataProductRepository repository;
  private final ProductPersistenceMapper mapper;

  public ProductPersistenceAdapter(
    SpringDataProductRepository repository,
    ProductPersistenceMapper mapper
  ) {
    this.repository = repository;
    this.mapper = mapper;
  }

  @Override
  public Product save(Product product) {
    ProductJpaEntity entity = mapper.toJpaEntity(product);
    ProductJpaEntity savedEntity = repository.save(entity);
    return mapper.toDomainEntity(savedEntity);
  }

  @Override
  public Optional<Product> findById(UUID id) {
    return repository.findById(id).map(mapper::toDomainEntity);
  }
}
```

### 4.2 Event Adapters (`adapter/out/event/` & `adapter/in/event/`)

**`SpringEventPublisherAdapter.java` (Outbound Adapter — lõi gọi ra ngoài)**

```java
package com.example.demo.product.infrastructure.adapter.out.event;

import com.example.demo.product.application.port.out.EventPublisherPort;
import com.example.demo.product.domain.event.DomainEvent;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

@Component
public class SpringEventPublisherAdapter implements EventPublisherPort {

  private final ApplicationEventPublisher applicationEventPublisher;

  public SpringEventPublisherAdapter(ApplicationEventPublisher applicationEventPublisher) {
    this.applicationEventPublisher = applicationEventPublisher;
  }

  @Override
  public void publish(DomainEvent event) {
    applicationEventPublisher.publishEvent(event);
  }
}
```

**`ProductEventListener.java` (Inbound Adapter — lắng nghe sự kiện sau khi DB commit)**

```java
package com.example.demo.product.infrastructure.adapter.in.event;

import com.example.demo.product.api.ProductCreatedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class ProductEventListener {

  private static final Logger log = LoggerFactory.getLogger(ProductEventListener.class);

  @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
  public void handleProductCreatedEvent(ProductCreatedEvent event) {
    log.info(
      "Event Received after commit: New Product created with ID: {} and Name: {}",
      event.productId(),
      event.name()
    );
    // An toàn để gửi email, gọi external API hoặc đồng bộ read model tại đây
  }
}
```

### 4.3 Web Adapter (`adapter/in/web/`)

**`CreateProductRequest.java`** (tách riêng file)

```java
package com.example.demo.product.infrastructure.adapter.in.web.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record CreateProductRequest(
  @NotBlank(message = "Product name must not be blank") String name,
  @NotNull(message = "Price must not be null")
  @Positive(message = "Price must be greater than zero")
  BigDecimal price
) {}
```

**`ProductResponse.java`** (tách riêng file)

```java
package com.example.demo.product.infrastructure.adapter.in.web.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record ProductResponse(UUID id, String name, BigDecimal price) {}
```

**`ProductWebMapper.java` (Mapper riêng cho Web)**

```java
package com.example.demo.product.infrastructure.adapter.in.web;

import com.example.demo.product.application.port.in.CreateProductCommand;
import com.example.demo.product.domain.model.Product;
import com.example.demo.product.infrastructure.adapter.in.web.dto.CreateProductRequest;
import com.example.demo.product.infrastructure.adapter.in.web.dto.ProductResponse;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ProductWebMapper {
  CreateProductCommand toCommand(CreateProductRequest request);
  ProductResponse toResponseDto(Product product);
}
```

**`ProductController.java`**

```java
package com.example.demo.product.infrastructure.adapter.in.web;

import com.example.demo.product.application.port.in.CreateProductUseCase;
import com.example.demo.product.domain.model.Product;
import com.example.demo.product.infrastructure.adapter.in.web.dto.CreateProductRequest;
import com.example.demo.product.infrastructure.adapter.in.web.dto.ProductResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

  private final CreateProductUseCase createProductUseCase;
  private final ProductWebMapper mapper;

  public ProductController(CreateProductUseCase createProductUseCase, ProductWebMapper mapper) {
    this.createProductUseCase = createProductUseCase;
    this.mapper = mapper;
  }

  @PostMapping
  public ResponseEntity<ProductResponse> createProduct(
    @Valid @RequestBody CreateProductRequest request
  ) {
    Product product = createProductUseCase.createProduct(mapper.toCommand(request));
    ProductResponse response = mapper.toResponseDto(product);
    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }
}
```

---

## 5. Tích hợp liên module: `order` gọi sang `product`

Thay vì để `order` import trực tiếp `GetProductUseCase` của `product`, `order` tự định nghĩa **Outbound Port** theo ngôn ngữ của chính nó và viết **Adapter** (Anti-Corruption Layer) chỉ gọi vào `com.example.demo.product.api.ProductFacade`.

**`ProductCatalogPort.java` (Outbound Port của `order`)**

```java
package com.example.demo.order.application.port.out;

import java.util.UUID;

public interface ProductCatalogPort {
  boolean checkProductAvailability(UUID productId);
}
```

**`ProductCatalogAdapter.java` (Outbound Adapter / ACL của `order`)**

```java
package com.example.demo.order.infrastructure.adapter.out.product;

import com.example.demo.order.application.port.out.ProductCatalogPort;
import com.example.demo.product.api.ProductFacade;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class ProductCatalogAdapter implements ProductCatalogPort {

  private final ProductFacade productFacade;

  public ProductCatalogAdapter(ProductFacade productFacade) {
    this.productFacade = productFacade;
  }

  @Override
  public boolean checkProductAvailability(UUID productId) {
    return productFacade.findById(productId).isPresent();
  }
}
```

---

## 6. Tóm tắt luồng hoạt động (Data Flow)

### Luồng tạo sản phẩm (`POST /api/v1/products`)

1. **Client** gửi POST request đến `ProductController` (`adapter/in/web`).
2. Jakarta Validation kiểm tra `@Valid CreateProductRequest`; `ProductWebMapper` chuyển sang `CreateProductCommand` rồi gọi `CreateProductUseCase` (`application/port/in`).
3. `ProductService` tạo Domain Entity `Product` (tự kiểm tra toàn bộ invariant và ném `InvalidProductException` nếu vi phạm).
4. `ProductService` gọi `ProductRepository` (`domain/repository`).
5. `ProductPersistenceAdapter` dùng `ProductPersistenceMapper` chuyển `Product` → `ProductJpaEntity`, lưu xuống MySQL qua `SpringDataProductRepository` (gọi `persist()` trực tiếp nhờ `Persistable<UUID>`), rồi map ngược về `Product`.
6. `ProductService` gọi `EventPublisherPort` để phát `ProductCreatedEvent` thông qua `SpringEventPublisherAdapter`.
7. Sau khi transaction commit thành công (`AFTER_COMMIT`), `ProductEventListener` (`adapter/in/event`) bắt sự kiện và thực hiện tác vụ phụ (ghi log, gửi email...).
8. `ProductController` dùng `ProductWebMapper` chuyển `Product` → `ProductResponse` và trả về HTTP `201 Created`.

### Luồng gọi liên module (`order` → `product`)

1. Logic nghiệp vụ trong `order` gọi `ProductCatalogPort` (`order/application/port/out`).
2. `ProductCatalogAdapter` gọi sang cửa ngõ công khai `ProductFacade` (`product/api`).
3. `ProductFacadeImpl` ủy quyền lại `GetProductUseCase` nội bộ của `product` và trả về `Optional<ProductSummaryDto>`.
4. `ProductCatalogAdapter` kiểm tra `.isPresent()` để trả kết quả cho `order` — hoàn toàn không làm rò rỉ `Product` hay `ProductJpaEntity` ra ngoài.

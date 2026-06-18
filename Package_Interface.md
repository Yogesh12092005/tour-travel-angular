# Package Interface Documentation

## Package Interface Specification

### Overview

The Package Interface defines the structure and data types used throughout the YSK Tour & Travels Travel Management System for managing tour packages. This interface ensures type safety and consistency across the application.

---

## Package Interface Definition

### TypeScript Interface

```typescript
interface Package {
  _id: string;                    // MongoDB ObjectId
  title: string;                  // Package title (required)
  description: string;            // Detailed description
  category: PackageCategory;      // Package category
  price: number;                  // Base price per person (required)
  duration: string;               // Duration (e.g., "3 Days 2 Nights")
  location: string;               // Primary location
  image: string;                  // Main package image URL
  inclusions: string[];           // Included items/services
  exclusions: string[];           // Excluded items/services
  highlights: string[];           // Key highlights/features
  rating: number;                 // Average rating (0-5)
  reviews: number;                // Total number of reviews
  isActive: boolean;              // Package availability status
  createdAt: Date;                // Creation timestamp
  updatedAt: Date;                // Last update timestamp
}
```

### Package Category Enum

```typescript
enum PackageCategory {
  ADVENTURE = 'adventure',
  CULTURAL = 'cultural',
  BEACH = 'beach',
  MOUNTAIN = 'mountain',
  CITY = 'city',
  WILDLIFE = 'wildlife',
  HERITAGE = 'heritage',
  ROMANTIC = 'romantic',
  FAMILY = 'family'
}
```

---

## Detailed Field Specifications

### Required Fields

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| `_id` | string | MongoDB unique identifier | Auto-generated |
| `title` | string | Package display name | Min: 3 chars, Max: 100 chars |
| `price` | number | Base price per person in INR | Min: 100, Max: 999999 |
| `category` | PackageCategory | Package classification | Must be valid enum value |

### Optional Fields

| Field | Type | Description | Default Value |
|-------|------|-------------|---------------|
| `description` | string | Detailed package description | Empty string |
| `duration` | string | Trip duration | "Not specified" |
| `location` | string | Primary destination | "Not specified" |
| `image` | string | Main image URL | Default package image |
| `inclusions` | string[] | Included services | Empty array |
| `exclusions` | string[] | Excluded services | Empty array |
| `highlights` | string[] | Key features | Empty array |

### Auto-Managed Fields

| Field | Type | Description | Auto-Generated |
|-------|------|-------------|----------------|
| `rating` | number | Average user rating | 0 |
| `reviews` | number | Total review count | 0 |
| `isActive` | boolean | Package availability | true |
| `createdAt` | Date | Creation timestamp | Current date |
| `updatedAt` | Date | Last update timestamp | Current date |

---

## Package Categories Explained

### Adventure Packages
- **Description**: High-adrenaline activities and extreme sports
- **Examples**: Trekking, rock climbing, water sports, paragliding
- **Target Audience**: Adventure enthusiasts, thrill-seekers

### Cultural Packages
- **Description**: Immersive cultural experiences and heritage tours
- **Examples**: Temple tours, traditional festivals, local village visits
- **Target Audience**: Culture enthusiasts, history buffs

### Beach Packages
- **Description**: Coastal destinations and water activities
- **Examples**: Beach resorts, island hopping, scuba diving
- **Target Audience**: Relaxation seekers, beach lovers

### Mountain Packages
- **Description**: Mountain destinations and hill stations
- **Examples**: Mountain trekking, ski resorts, hill station tours
- **Target Audience**: Nature lovers, photography enthusiasts

### City Packages
- **Description**: Urban experiences and city tours
- **Examples**: City sightseeing, shopping tours, nightlife
- **Target Audience**: Urban explorers, shopping enthusiasts

### Wildlife Packages
- **Description**: Wildlife safaris and nature experiences
- **Examples**: Jungle safaris, bird watching, wildlife photography
- **Target Audience**: Wildlife enthusiasts, photographers

### Heritage Packages
- **Description**: Historical sites and UNESCO heritage locations
- **Examples**: Monument tours, archaeological sites, heritage walks
- **Target Audience**: History enthusiasts, educational tours

### Romantic Packages
- **Description**: Couple-friendly destinations and romantic experiences
- **Examples**: Honeymoon packages, romantic dinners, couple spas
- **Target Audience**: Couples, honeymooners

### Family Packages
- **Description**: Family-friendly destinations and activities
- **Examples**: Theme parks, family resorts, kid-friendly tours
- **Target Audience**: Families with children, multi-generational groups

---

## Package Validation Rules

### Title Validation
```typescript
const titleValidation = {
  required: true,
  minLength: 3,
  maxLength: 100,
  pattern: /^[a-zA-Z0-9\s\-_,.]+$/,
  message: "Title must be 3-100 characters and contain only letters, numbers, spaces, hyphens, underscores, commas, and periods"
};
```

### Price Validation
```typescript
const priceValidation = {
  required: true,
  min: 100,
  max: 999999,
  type: 'number',
  message: "Price must be between ₹100 and ₹9,99,999"
};
```

### Category Validation
```typescript
const categoryValidation = {
  required: true,
  enum: ['adventure', 'cultural', 'beach', 'mountain', 'city', 'wildlife', 'heritage', 'romantic', 'family'],
  message: "Category must be one of the predefined package categories"
};
```

### Image URL Validation
```typescript
const imageValidation = {
  type: 'url',
  pattern: /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i,
  message: "Image must be a valid URL pointing to an image file"
};
```

---

## Package Interface Usage Examples

### Creating a New Package

```typescript
const newPackage: Package = {
  _id: '', // Will be auto-generated by MongoDB
  title: "Manali Adventure Trek",
  description: "Experience the thrill of trekking in the beautiful Himalayas",
  category: PackageCategory.ADVENTURE,
  price: 8999,
  duration: "4 Days 3 Nights",
  location: "Manali, Himachal Pradesh",
  image: "https://example.com/images/manali-trek.jpg",
  inclusions: [
    "Accommodation in mountain camps",
    "All meals during trek",
    "Professional trek guide",
    "Trekking equipment",
    "First aid support"
  ],
  exclusions: [
    "Personal expenses",
    "Travel insurance",
    "Alcohol and beverages",
    "Tips and gratuities"
  ],
  highlights: [
    "Snow-capped mountain views",
    "Alpine lake visits",
    "Local village interaction",
    "Campfire nights",
    "Photography opportunities"
  ],
  rating: 4.5,
  reviews: 128,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
};
```

### Updating Package Information

```typescript
const updatePackage: Partial<Package> = {
  title: "Manali Adventure Trek - Premium Edition",
  price: 10999,
  description: "Enhanced trekking experience with premium accommodations",
  inclusions: [
    "Luxury mountain camps",
    "Gourmet meals during trek",
    "Expert trek guide + assistant",
    "Premium trekking equipment",
    "Medical support on call",
    "Photography service"
  ],
  updatedAt: new Date()
};
```

### Filtering Packages by Category

```typescript
const adventurePackages: Package[] = allPackages.filter(
  (pkg: Package) => pkg.category === PackageCategory.ADVENTURE && pkg.isActive
);
```

### Searching Packages

```typescript
const searchPackages = (packages: Package[], searchTerm: string): Package[] => {
  const term = searchTerm.toLowerCase();
  return packages.filter(pkg => 
    pkg.title.toLowerCase().includes(term) ||
    pkg.description.toLowerCase().includes(term) ||
    pkg.location.toLowerCase().includes(term) ||
    pkg.highlights.some(highlight => highlight.toLowerCase().includes(term))
  );
};
```

---

## Package Interface in Components

### Package Card Component

```typescript
@Component({
  selector: 'app-package-card',
  templateUrl: './package-card.component.html'
})
export class PackageCardComponent {
  @Input() package: Package;
  @Output() bookNow = new EventEmitter<Package>();

  getCategoryIcon(category: PackageCategory): string {
    const icons = {
      [PackageCategory.ADVENTURE]: 'hiking',
      [PackageCategory.CULTURAL]: 'temple',
      [PackageCategory.BEACH]: 'beach_access',
      [PackageCategory.MOUNTAIN]: 'landscape',
      [PackageCategory.CITY]: 'location_city',
      [PackageCategory.WILDLIFE]: 'pets',
      [PackageCategory.HERITAGE]: 'account_balance',
      [PackageCategory.ROMANTIC]: 'favorite',
      [PackageCategory.FAMILY]: 'family_restroom'
    };
    return icons[category] || 'travel_explore';
  }

  formatPrice(price: number): string {
    return `₹${price.toLocaleString('en-IN')}`;
  }

  onBookNow(): void {
    this.bookNow.emit(this.package);
  }
}
```

### Package Service

```typescript
@Injectable({
  providedIn: 'root'
})
export class PackageService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getPackages(): Observable<Package[]> {
    return this.http.get<Package[]>(`${this.apiUrl}/packages`);
  }

  getPackageById(id: string): Observable<Package> {
    return this.http.get<Package>(`${this.apiUrl}/packages/${id}`);
  }

  createPackage(packageData: Omit<Package, '_id' | 'createdAt' | 'updatedAt'>): Observable<Package> {
    return this.http.post<Package>(`${this.apiUrl}/packages`, packageData);
  }

  updatePackage(id: string, packageData: Partial<Package>): Observable<Package> {
    return this.http.put<Package>(`${this.apiUrl}/packages/${id}`, packageData);
  }

  deletePackage(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/packages/${id}`);
  }

  getPackagesByCategory(category: PackageCategory): Observable<Package[]> {
    return this.http.get<Package[]>(`${this.apiUrl}/packages?category=${category}`);
  }
}
```

---

## Database Schema Implementation

### MongoDB Schema

```javascript
const packageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 2000
  },
  category: {
    type: String,
    required: true,
    enum: ['adventure', 'cultural', 'beach', 'mountain', 'city', 'wildlife', 'heritage', 'romantic', 'family']
  },
  price: {
    type: Number,
    required: true,
    min: 100,
    max: 999999
  },
  duration: {
    type: String,
    trim: true,
    maxlength: 50
  },
  location: {
    type: String,
    trim: true,
    maxlength: 100
  },
  image: {
    type: String,
    trim: true,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
      },
      message: 'Image must be a valid URL pointing to an image file'
    }
  },
  inclusions: [{
    type: String,
    trim: true,
    maxlength: 200
  }],
  exclusions: [{
    type: String,
    trim: true,
    maxlength: 200
  }],
  highlights: [{
    type: String,
    trim: true,
    maxlength: 200
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviews: {
    type: Number,
    default: 0,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
packageSchema.index({ category: 1, isActive: 1 });
packageSchema.index({ price: 1 });
packageSchema.index({ rating: -1 });
packageSchema.index({ location: 1 });
packageSchema.index({ title: 'text', description: 'text', location: 'text' });

module.exports = mongoose.model('Package', packageSchema);
```

---

## API Endpoints for Package Management

### Package API Routes

```typescript
// GET /api/packages - Get all packages
// GET /api/packages/:id - Get package by ID
// GET /api/packages?category=:category - Get packages by category
// GET /api/packages?search=:term - Search packages
// POST /api/packages - Create new package (Admin only)
// PUT /api/packages/:id - Update package (Admin only)
// DELETE /api/packages/:id - Delete package (Admin only)
// PATCH /api/packages/:id/status - Toggle package status (Admin only)
```

### Request/Response Examples

#### Get All Packages Response
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
      "title": "Manali Adventure Trek",
      "description": "Experience the thrill of trekking in the beautiful Himalayas",
      "category": "adventure",
      "price": 8999,
      "duration": "4 Days 3 Nights",
      "location": "Manali, Himachal Pradesh",
      "image": "https://example.com/images/manali-trek.jpg",
      "inclusions": ["Accommodation", "Meals", "Guide", "Equipment"],
      "exclusions": ["Personal expenses", "Insurance"],
      "highlights": ["Mountain views", "Lakes", "Village visits"],
      "rating": 4.5,
      "reviews": 128,
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-20T14:45:00.000Z"
    }
  ],
  "count": 1
}
```

#### Create Package Request
```json
{
  "title": "Goa Beach Paradise",
  "description": "Relax on the beautiful beaches of Goa",
  "category": "beach",
  "price": 12999,
  "duration": "5 Days 4 Nights",
  "location": "Goa",
  "image": "https://example.com/images/goa-beach.jpg",
  "inclusions": ["Beach resort stay", "Breakfast and dinner", "Water sports"],
  "exclusions": ["Lunch", "Transportation", "Personal expenses"],
  "highlights": ["Beach parties", "Water sports", "Seafood", "Night markets"]
}
```

---

## Package Interface Best Practices

### Performance Optimization

1. **Lazy Loading**: Load package images only when needed
2. **Caching**: Cache frequently accessed packages
3. **Pagination**: Implement pagination for large package lists
4. **Image Optimization**: Use optimized image formats and sizes

### Security Considerations

1. **Input Validation**: Validate all package data before saving
2. **Image Upload Security**: Scan uploaded images for malicious content
3. **Rate Limiting**: Implement rate limiting for package creation/update endpoints
4. **Authorization**: Ensure only authorized users can modify packages

### Data Integrity

1. **Unique Constraints**: Ensure package titles are unique within categories
2. **Referential Integrity**: Maintain relationships with bookings and reviews
3. **Audit Trail**: Track all package modifications
4. **Backup Strategy**: Regular backups of package data

---

## Testing Package Interface

### Unit Tests

```typescript
describe('Package Interface', () => {
  it('should create a valid package', () => {
    const package: Package = {
      _id: 'test-id',
      title: 'Test Package',
      category: PackageCategory.ADVENTURE,
      price: 5000,
      rating: 0,
      reviews: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    expect(package.title).toBe('Test Package');
    expect(package.category).toBe(PackageCategory.ADVENTURE);
    expect(package.price).toBe(5000);
  });

  it('should validate package categories', () => {
    const validCategories = Object.values(PackageCategory);
    expect(validCategories).toContain(PackageCategory.ADVENTURE);
    expect(validCategories).toContain(PackageCategory.BEACH);
    expect(validCategories.length).toBe(9);
  });
});
```

### Integration Tests

```typescript
describe('Package Service Integration', () => {
  let service: PackageService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PackageService]
    });
    service = TestBed.inject(PackageService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should fetch packages', () => {
    const mockPackages: Package[] = [
      {
        _id: '1',
        title: 'Test Package',
        category: PackageCategory.ADVENTURE,
        price: 5000,
        rating: 4.5,
        reviews: 10,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    service.getPackages().subscribe(packages => {
      expect(packages).toEqual(mockPackages);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/packages`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPackages);
  });
});
```

---

## Future Enhancements

### Planned Interface Improvements

1. **Enhanced Categories**: Add more specific package categories
2. **Dynamic Pricing**: Implement seasonal and group pricing
3. **Package Variants**: Support multiple variants of the same package
4. **Availability Calendar**: Add real-time availability tracking
5. **Package Bundling**: Support for package combinations

### Advanced Features

1. **AI-Powered Recommendations**: Intelligent package suggestions
2. **Virtual Tours**: 360-degree package previews
3. **Custom Package Builder**: Allow users to create custom packages
4. **Package Comparison**: Side-by-side package comparison tool
5. **Social Integration**: Social sharing and reviews integration

---

## Conclusion

The Package Interface provides a robust foundation for managing tour packages in the YSK Tour & Travels system. It ensures type safety, data integrity, and consistency across the application while supporting future enhancements and scalability requirements.

This interface serves as a contract between frontend and backend components, enabling seamless data flow and maintainable code architecture.

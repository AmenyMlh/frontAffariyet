import { HttpErrorResponse, HttpEvent, HttpEventType, HttpResponse } from '@angular/common/http';
import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Property } from 'src/app/core/models/property.model';
import { CloudinaryService } from 'src/app/core/services/cloudinary.service';
import { PropertyService } from 'src/app/core/services/property.service';
import { getAgencyIdFromToken, getUserIdFromToken, isUserActiveFromToken } from 'src/app/core/utils/jwt-helper';

@Component({
  selector: 'app-property',
  templateUrl: './property.component.html',
  styleUrls: ['./property.component.scss']
})
export class PropertyComponent {
  properties: Property[] = [];
  property: Property = new Property();
  submitted = false;
  agencyId: number = getAgencyIdFromToken();
  selectedProperty!: Property;
  selectedPropertyFiles: File[] = [];
  selectedImages: File[] = [];
  masterSelected: boolean = false;
  service = { searchTerm: '', page: 1, pageSize: 10, startIndex: 1, endIndex: 10 };
  totalRecords: number = 0;
  page: any = 1;
  pageSize: any = 3;
  startIndex: number = 0;
  endIndex: number = 3;
  filterType: string = '';
  filterStatus: string = '';
  filterPrice: number | null = null; 
  filterLocation: string = '';
  isEdit: boolean = false;  
  showForm: boolean = false;
  deleteId: any;
  uploading: boolean = false;
  uploadProgress: number = 0;
  isActive: boolean = false;
  filter: any = {
    title: '',
    description: '',
    type: '',
    propertyStatus: '',
    priceMin: null,  
    priceMax: null,  
    location: ''
  };
  @ViewChild('viewPropertyModal') viewPropertyModal: any;
  constructor(private propertyService: PropertyService, private modalService: NgbModal,
      private cloudinaryService: CloudinaryService, private toastr: ToastrService, private router: Router) {}

  ngOnInit(): void {
    this.isActive = isUserActiveFromToken();
    this.loadProperties();
  }
  applyFilters(): void {
    this.properties = this.properties
      .filter(property => !this.filterStatus || property.propertyStatus === this.filterStatus)
      .filter(property => !this.filterType || property.type === this.filterType)
      .filter(property => !this.service.searchTerm || 
        property.title.toLowerCase().includes(this.service.searchTerm.toLowerCase()) ||
        property.type?.toLowerCase().includes(this.service.searchTerm.toLowerCase()) ||
        property.location?.toLowerCase().includes(this.service.searchTerm.toLowerCase())
      );
  }

  loadProperties(): void {
  this.propertyService.getPropertyByAgencyId(this.agencyId).subscribe(
    (data: Property[]) => {
      this.properties = data;
      console.log("properties : ",this.properties)
      this.totalRecords = data.length;
      this.applyFilters();
    },
    (error) => {
      console.error('Failed to load properties', error);
      this.toastr.error('Erreur lors du chargement des propriétés', 'Erreur');
    }
  );
}

  openModal(content: any) {
    this.submitted = false;
    this.isEdit = false;  
    this.property = new Property();  
    this.selectedImages = [];
    this.selectedPropertyFiles = [];
    this.modalService.open(content, { size: 'md', centered: true });
  }

  editModal(content: any, id: number) {
    console.log(id);
    this.submitted = false;
    this.isEdit = true;  
    this.propertyService.getPropertyById(id).subscribe(
      (data: Property) => {
        this.property = data;  
        this.modalService.open(content, { size: 'lg', centered: true });
      },
      (error) => {
        console.error('Failed to load property for editing', error);
        this.toastr.error('Erreur lors du chargement de la propriété', 'Erreur');
      }
    );
  }

  confirm(content: any, id: any) {
    this.deleteId = id;
    this.modalService.open(content, { centered: true });
  }

  deleteProperty() {
  this.propertyService.deleteProperty(this.deleteId).subscribe(
    () => {
      this.toastr.success('Propriété supprimée avec succès', 'Succès');
      this.close();
      this.loadProperties();
    },
    (error) => {
      console.error('Failed to delete property', error);
      this.toastr.error('Erreur lors de la suppression de la propriété', 'Erreur');
    }
  );
}

  onFileSelect(event: any, type: string) {
    const files: FileList = event.target.files;
    if (type === 'propertyFiles') {
      this.selectedPropertyFiles = Array.from(files);
    } else if (type === 'images') {
      this.selectedImages = Array.from(files);
    }
  }

  triggerFileInput(field: string): void {
    const fileInput = document.getElementById(`${field}Input`) as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }


  getStatusClass(status: string): string {
    console.log("le status est "+status);
    switch(status) {
      case 'AVAILABLE':
        return 'badge-soft-success';
      case 'SOLD':
        return 'badge-soft-danger';
      case 'RENTED':
        return 'badge-soft-warning';
      default:
        return 'badge-soft-default';
    }
  }

  close(): void {
    this.modalService.dismissAll();
  }

  openViewProperty(id: number) {
    this.propertyService.getPropertyById(id).subscribe(
      (property) => {
        this.selectedProperty = property;
        this.modalService.open(this.viewPropertyModal, { size: 'lg', centered: true }); 
      },
      (error) => {
        console.error('Erreur lors du chargement de la propriété', error);
      }
    );
  }
  clearFilters(): void {
    this.filter = {
      title: '',
      description: '',
      type: '',
      propertyStatus: '',
      price: null
    };
  }
  openAddForm(): void {
  this.isEdit = false;
  this.selectedProperty = new Property();
  this.router.navigate(['/home/pages/apps/create-property']);
}

editProperty(id: number): void {
  this.router.navigate(['/home/pages/apps/edit-property', id]);
}



onFormSubmit(property: Property): void {
  if (this.isEdit) {
    this.propertyService.updateProperty(this.property.id,property).subscribe(() => {
      this.loadProperties();
      this.showForm = false;
    });
  } else {
    this.propertyService.addProperty(property).subscribe(() => {
      this.loadProperties();
      this.showForm = false;
    });
  }
}

handleFileSelection(event: { event: any, type: string }): void {
  // Tu peux ici uploader directement les fichiers à l'API ou stocker localement
  const files = event.event.target.files;
  const type = event.type;
  console.log('Fichiers sélectionnés pour', type, files);
}

  
}

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Property } from '../../../../core/models/property.model';
import { ToastrService } from 'ngx-toastr';
import { getAgencyIdFromToken, isUserActiveFromToken } from 'src/app/core/utils/jwt-helper';
import { PropertyService } from 'src/app/core/services/property.service';
import { CloudinaryService } from 'src/app/core/services/cloudinary.service';
import { HttpResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
@Component({
  selector: 'app-property-form',
  templateUrl: './property-form.component.html'
})
export class PropertyFormComponent implements OnInit {

  selectedProperty!: Property;
  selectedPropertyFiles: File[] = [];
  selectedImages: File[] = [];
  property: Property = new Property();
  isEdit: boolean = false;
  isActive: boolean = false;

  @Output() formSubmitted = new EventEmitter<Property>();
  @Output() fileSelected = new EventEmitter<{ event: any, type: 'files' | 'images' }>();



  constructor(private propertyService: PropertyService,
    private cloudinaryService: CloudinaryService, private toastr: ToastrService, private route: ActivatedRoute,
    private router: Router) { }

  ngOnInit(): void {
    this.isActive = isUserActiveFromToken();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.loadProperty(+id);
    }

  }

  loadProperty(id: number): void {
    this.propertyService.getPropertyById(id).subscribe({
      next: (data) => {
        this.property = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement de la propriété', err);
        this.toastr.error('Erreur lors du chargement de la propriété');
        this.router.navigate(['/home/pages/apps/properties']);
      },
    });
  }
  async submitForm() {
    try {
      this.property.agencyId = getAgencyIdFromToken();
      const uploadedData = await this.uploadFiles();

      this.property.images = uploadedData.images.filter(url => url !== '');
      this.property.files = uploadedData.propertyFiles.filter(url => url !== '');

      if (this.isEdit) {
        this.propertyService.updateProperty(this.property.id, this.property).subscribe(
          (response) => {
            this.toastr.success('Propriété mise à jour avec succès', 'Succès');
            this.router.navigate(['/home/pages/apps/properties']);
          },
          (error) => {
            console.error('Error updating property:', error);
            this.toastr.error('Erreur lors de la mise à jour de la propriété', 'Erreur');
          }
        );
      } else {
        this.propertyService.addProperty(this.property).subscribe(
          (response) => {
            this.toastr.success('Propriété ajoutée avec succès', 'Succès');
            this.router.navigate(['/home/pages/apps/properties']);
          },
          (error) => {
            console.error('Error adding property:', error);
            this.toastr.error('Erreur lors de l\'ajout de la propriété', 'Erreur');
          }
        );
      }
    } catch (error) {
      console.error('Error submitting property:', error);
      this.toastr.error('Erreur lors de la soumission du formulaire', 'Erreur');
    }
  }
  async uploadFiles(): Promise<{ images: string[]; propertyFiles: string[] }> {
    const uploadedData: { images: string[]; propertyFiles: string[] } = {
      images: [],
      propertyFiles: [],
    };

    try {
      const imageUploadObservables = this.selectedImages.map((file) => {
        return this.cloudinaryService.uploadImage(file).toPromise().then(response => {
          if (response instanceof HttpResponse && response.body?.secure_url) {
            uploadedData.images.push(response.body.secure_url);
          }
        });
      });

      const propertyFileUploadObservables = this.selectedPropertyFiles.map((file) => {
        return this.cloudinaryService.uploadImage(file).toPromise().then(response => {
          if (response instanceof HttpResponse && response.body?.secure_url) {
            uploadedData.propertyFiles.push(response.body.secure_url);
          }
        });
      });

      await Promise.all([...imageUploadObservables, ...propertyFileUploadObservables]);

    } catch (error) {
      console.error('Error uploading files:', error);
      this.toastr.error('Erreur lors du téléchargement des fichiers', 'Erreur');
    }

    return uploadedData;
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

  cancel(): void {
    this.router.navigate(['/home/pages/apps/properties']);
  }

}

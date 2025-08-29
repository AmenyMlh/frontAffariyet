import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BankService } from 'src/app/core/services/bank.service';
import { CloudinaryService } from 'src/app/core/services/cloudinary.service';
import { Bank } from 'src/app/core/models/bank.model';
import { HttpEventType, HttpResponse } from '@angular/common/http';

@Component({
  selector: 'app-bank',
  templateUrl: './bank.component.html',
  styleUrls: ['./bank.component.scss']
})
export class BankComponent implements OnInit {
  banks: Bank[] = [];
  bank: Bank = new Bank();
  submitted = false;
  selectedBank: Bank = new Bank();
  service = { searchTerm: '', page: 1, pageSize: 10, startIndex: 1, endIndex: 10 };
  totalRecords: number = 0;
  page: any = 1;
  pageSize: any = 3;
  startIndex: number = 0;
  endIndex: number = 3;
  isEdit: boolean = false;
  selectedBankFile: File[] = [];
  searchTerm: string = ''; 
  deleteId: any;
  uploading: boolean = false;
  uploadProgress: number = 0;
  showAlert = false;
  alertType = ''; 
  alertMessage = '';

  constructor(private bankService: BankService, private modalService: NgbModal,
        private cloudinaryService: CloudinaryService) { }

  ngOnInit(): void {
    this.loadBanks(); 
  }

  loadBanks(): void {
    this.bankService.getBanks().subscribe((data: Bank[]) => {
      this.banks = data;
    });
  }

  openModal(content: any) {
    this.submitted = false;
    this.isEdit = false;
    this.bank = new Bank();
    this.selectedBankFile = [];
    this.modalService.open(content, { size: 'md', centered: true });
  }
 editModal(content: any, id: number) {
    console.log(id);
    this.submitted = false;
    this.isEdit = true;  
    this.bankService.getBankById(id).subscribe(
      (data: Bank) => {
        this.bank = data;  
        this.modalService.open(content, { size: 'lg', centered: true });
      },
      (error) => {
        console.error('Failed to load bank for editing', error);
      }
    );
  }
  
  close(): void {
    this.modalService.dismissAll();
  }

  onCloseAlert(): void {
    this.showAlert = false;
  }

  confirm(content: any, id: any) {
    this.deleteId = id;
    this.modalService.open(content, { centered: true });
  }

  // Method to handle file selection
  onFileSelect(event: any): void {
    const file = event.target.files[0];  // Get the selected file
    if (file) {
      this.selectedBankFile = [file];  // Store the selected file in the array
    }
  }

  async submitForm() {
    try {
      // Upload only the RIB file
      const uploadedData = await this.uploadRibFile(); 

      // Assign the RIB file URL to the property
      this.bank.ribUrl = uploadedData.ribFile ? uploadedData.ribFile : '';

      // Check if it's an edit or add operation
      if (this.isEdit) {
        this.bankService.updateBank(this.bank.id!, this.bank).subscribe(
          (response) => {
            console.log('Bank updated successfully:', response);
            this.close();
            this.loadBanks();
          },
          (error) => {
            console.error('Error updating bank:', error);
          }
        );
      } else {
        this.bankService.createBank(this.bank).subscribe(
          (response) => {
            console.log('Bank added successfully:', response);
            this.close();
            this.loadBanks();
          },
          (error) => {
            console.error('Error adding bank:', error);
          }
        );
      }
    } catch (error) {
      console.error('Error submitting bank:', error);
    }
  }

  async uploadRibFile(): Promise<{ ribFile: string | null }> {
    const uploadedData: { ribFile: string | null } = { ribFile: null };

    try {
      // Ensure we are uploading a single file (RIB file)
      if (this.selectedBankFile && this.selectedBankFile.length > 0) {
        const ribFile = this.selectedBankFile[0]; // Take the first file (RIB file)

        this.uploading = true;
        this.uploadProgress = 0;

        // Call the upload service to upload the file
        this.cloudinaryService.uploadImage(ribFile).subscribe(
          event => {
            switch (event.type) {
              case HttpEventType.UploadProgress:
                // If the event is an upload progress event, update the progress
                if (event.total) {
                  this.uploadProgress = Math.round((100 * event.loaded) / event.total);
                }
                break;
              case HttpEventType.Response:
                // If the event is the final response, capture the file URL
                uploadedData.ribFile = event.body?.secure_url;  // Assuming the response contains `secure_url`
                this.uploading = false;
                break;
            }
          },
          error => {
            this.uploading = false;
            this.alertType = 'danger';
            this.alertMessage = `Failed to upload the RIB file.`;
            this.showAlert = true;
            console.error('Error uploading RIB file:', error);
          }
        );
      }
    } catch (error) {
      this.uploading = false;
      this.alertType = 'danger';
      this.alertMessage = `Failed to upload the RIB file.`;
      this.showAlert = true;
      console.error('Error uploading RIB file:', error);
    }

    return uploadedData;
  }

  deleteBank(): void {
    this.bankService.deleteBank(this.deleteId).subscribe(
      () => {
        console.log('Bank deleted successfully');
        this.close();
        this.loadBanks();
      },
      (error) => {
        console.error('Failed to delete bank', error);
      }
    );
  }
}
